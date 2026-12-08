'use client';

import ArrowBack from '@mui/icons-material/ArrowBack';
import BakeryDiningOutlined from '@mui/icons-material/BakeryDiningOutlined';
import DinnerDiningOutlined from '@mui/icons-material/DinnerDiningOutlined';
import LunchDiningOutlined from '@mui/icons-material/LunchDiningOutlined';
import ShoppingBasketOutlined from '@mui/icons-material/ShoppingBasketOutlined';
import { Alert, Box, Button, Divider, Grid, InputAdornment, Paper, Skeleton, Stack, TextField, Typography } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { getErrorMessage, useLazyGetMealProductsQuery } from '@/services/api';
import { addToCart, selectCartItems } from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { mealGroupLabels, meals, suggestMealBasket, type Meal } from '@/utils/mealBasket';
import { centsToInput, formatBRL, parseBRLToCents } from '@/utils/money';
import { getProductImage } from '@/utils/productImages';

const mealOptions = [
  { id: 'breakfast', icon: BakeryDiningOutlined },
  { id: 'lunch', icon: LunchDiningOutlined },
  { id: 'dinner', icon: DinnerDiningOutlined },
] as const;

const MAX_BUDGET_CENTS = 10_000_000;

export default function MealBasketsPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const cart = useAppSelector(selectCartItems);
  const hydrated = useAppSelector((state) => state.cart.hydrated);
  const [meal, setMeal] = useState<Meal>('breakfast');
  const [budget, setBudget] = useState(centsToInput(meals.breakfast.budgetCents));
  const [budgetError, setBudgetError] = useState(false);
  const [submittedBudget, setSubmittedBudget] = useState<number | null>(null);
  const [loadProducts, { currentData: products, isFetching, isError, error }] = useLazyGetMealProductsQuery();
  const suggestion = products && submittedBudget !== null
    ? suggestMealBasket(meal, submittedBudget, products, cart)
    : null;

  function selectMeal(value: Meal) {
    if (value === meal) return;
    setMeal(value);
    setBudget(centsToInput(meals[value].budgetCents));
    setBudgetError(false);
    setSubmittedBudget(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const budgetCents = parseBRLToCents(budget);
    if (budgetCents === null || budgetCents < 1 || budgetCents > MAX_BUDGET_CENTS) {
      setBudgetError(true);
      setSubmittedBudget(null);
      return;
    }
    setBudgetError(false);
    setSubmittedBudget(budgetCents);
    void loadProducts();
  }

  function addBasket() {
    if (!suggestion?.items.length || !hydrated || isFetching || isError) return;
    for (const { product } of suggestion.items) {
      dispatch(addToCart({ product, quantity: 1 }));
    }
    router.push('/carrinho');
  }

  return (
    <>
      <Button component={Link} href="/" startIcon={<ArrowBack />} sx={{ mb: 2, ml: -1 }}>
        Voltar ao catálogo
      </Button>
      <Typography component="h1" variant="h3" sx={{ fontSize: { xs: 30, md: 44 }, mb: 1 }}>
        Monte sua cesta
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Escolha a refeição e quanto quer gastar nos itens da cesta.
      </Typography>

      <Grid container spacing={3} alignItems="flex-start">
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper component="form" onSubmit={handleSubmit} noValidate variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack spacing={2.5}>
              <Stack role="group" aria-label="Refeição" spacing={1}>
                {mealOptions.map(({ id, icon: Icon }) => (
                  <Button
                    key={id}
                    variant={meal === id ? 'contained' : 'outlined'}
                    aria-pressed={meal === id}
                    onClick={() => selectMeal(id)}
                    startIcon={<Icon />}
                    sx={{ justifyContent: 'flex-start', py: 1.25 }}
                  >
                    {meals[id].label}
                  </Button>
                ))}
              </Stack>
              <TextField
                label="Orçamento"
                value={budget}
                error={budgetError}
                helperText={budgetError ? 'Informe um valor entre R$ 0,01 e R$ 100.000,00.' : undefined}
                onChange={(event) => {
                  setBudget(event.target.value);
                  setBudgetError(false);
                  setSubmittedBudget(null);
                }}
                slotProps={{
                  input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> },
                  htmlInput: { inputMode: 'decimal', maxLength: 16 },
                }}
              />
              <Button type="submit" variant="contained" color="secondary" disabled={isFetching || !hydrated}>
                Sugerir cesta
              </Button>
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          {submittedBudget !== null && isFetching && (
            <Skeleton variant="rounded" height={260} aria-label="Consultando o catálogo" />
          )}
          {submittedBudget !== null && !isFetching && isError && (
            <Alert severity="error" action={<Button color="inherit" onClick={() => void loadProducts()}>Tentar de novo</Button>}>
              {getErrorMessage(error)}
            </Alert>
          )}
          {suggestion && !isFetching && !isError && (
            <Paper component="section" aria-labelledby="basket-result" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
              <Stack spacing={2}>
                <Typography component="h2" variant="h5" id="basket-result">
                  Sua cesta de {meals[meal].label.toLocaleLowerCase('pt-BR')}
                </Typography>

                {suggestion.missing.length > 0 && (
                  <Alert severity="warning">
                    {suggestion.items.length ? 'Parte da cesta ficou de fora.' : 'Nenhum item disponível cabe nesta cesta.'}
                    <Box component="ul" sx={{ my: 0.5, pl: 2 }}>
                      {suggestion.missing.map(({ group, reason }) => (
                        <li key={group}>
                          {mealGroupLabels[group]}{reason === 'stock' ? ' sem saldo disponível.' : ' fora do saldo do orçamento.'}
                        </li>
                      ))}
                    </Box>
                  </Alert>
                )}

                {suggestion.items.length > 0 && (
                  <Stack component="ul" spacing={1.5} divider={<Divider />} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                    {suggestion.items.map(({ group, product }) => {
                      const image = getProductImage(product.name);
                      return (
                        <Stack component="li" key={product.id} direction="row" spacing={1.5} alignItems="center">
                          {image && (
                            <Box component="img" src={image} alt="" width={48} height={48} sx={{ borderRadius: 1, objectFit: 'cover' }} />
                          )}
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="caption" color="text.secondary">{mealGroupLabels[group]}</Typography>
                            <Typography sx={{ fontWeight: 700 }}>{product.name}</Typography>
                            <Typography variant="body2" color="text.secondary">1 unidade</Typography>
                          </Box>
                          <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatBRL(product.priceCents)}</Typography>
                        </Stack>
                      );
                    })}
                  </Stack>
                )}

                <Divider />
                <Stack direction="row" justifyContent="space-between" gap={2}>
                  <Typography sx={{ fontWeight: 700 }}>Total da cesta</Typography>
                  <Typography sx={{ fontWeight: 800, color: 'primary.main' }}>{formatBRL(suggestion.totalCents)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" gap={2}>
                  <Typography color="text.secondary">Saldo do orçamento</Typography>
                  <Typography>{formatBRL(suggestion.remainingCents)}</Typography>
                </Stack>
                <Button
                  variant="contained"
                  startIcon={<ShoppingBasketOutlined />}
                  disabled={!suggestion.items.length}
                  onClick={addBasket}
                >
                  Adicionar cesta ao carrinho
                </Button>
              </Stack>
            </Paper>
          )}
        </Grid>
      </Grid>
    </>
  );
}
