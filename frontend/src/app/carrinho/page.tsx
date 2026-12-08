'use client';

import ArrowBack from '@mui/icons-material/ArrowBack';
import LockOutlined from '@mui/icons-material/LockOutlined';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { useState } from 'react';
import { CartItemRow } from '@/components/CartItemRow';
import { EmptyState } from '@/components/EmptyState';
import { OrderSuccessDialog } from '@/components/OrderSuccessDialog';
import { getErrorMessage, getOutOfStockDetails, getUpdatedPrices, useCreateOrderMutation } from '@/services/api';
import {
  clearCart,
  selectCartCount,
  selectCartItems,
  selectCartTotalCents,
  syncWithProducts,
} from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { notify } from '@/store/notificationSlice';
import type { Order } from '@/types';
import { formatBRL } from '@/utils/money';

/** Página do carrinho com resumo e botão "Finalizar compra". */
export default function CartPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const count = useAppSelector(selectCartCount);
  const totalCents = useAppSelector(selectCartTotalCents);
  const hydrated = useAppSelector((state) => state.cart.hydrated);

  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const [checkoutError, setCheckoutError] = useState<{ message: string; cartAdjusted: boolean } | null>(null);
  const [priceNotice, setPriceNotice] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  /**
   * Fluxo da compra:
   *  1. Envia os itens e o total exibido para detectar mudanças no preço.
   *  2. Sucesso: limpa o carrinho e mostra a confirmação. O RTK Query
   *     invalida a tag "Product", então o catálogo busca o estoque novo.
   *  3. Erro 409: mostra qual produto não tem estoque e ajusta o carrinho.
   */
  const handleCheckout = async () => {
    setCheckoutError(null);
    setPriceNotice(null);
    try {
      const order = await createOrder({
        expectedTotalCents: totalCents,
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      }).unwrap();
      dispatch(clearCart());
      setConfirmedOrder(order);
    } catch (error) {
      const updatedPrices = getUpdatedPrices(error);
      if (updatedPrices.length) {
        dispatch(syncWithProducts(updatedPrices));
        setPriceNotice(getErrorMessage(error));
        return;
      }
      const outOfStock = getOutOfStockDetails(error);
      if (outOfStock.length > 0) {
        // Atualiza o estoque conhecido para o que o backend informou
        dispatch(syncWithProducts(outOfStock.map((p) => ({ id: p.productId, stock: p.available }))));
      }
      setCheckoutError({
        message: getErrorMessage(error),
        cartAdjusted: outOfStock.length > 0,
      });
      dispatch(notify('Não foi possível confirmar a compra.', 'error'));
    }
  };

  if (!hydrated) {
    return <Skeleton variant="rounded" height={320} aria-label="Carregando carrinho" />;
  }

  return (
    <>
      <Button component={Link} href="/" startIcon={<ArrowBack />} sx={{ mb: 2, ml: -1 }}>
        Continuar comprando
      </Button>
      <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 30, md: 40 }, mb: 3 }}>
        Seu carrinho
      </Typography>

      {priceNotice && (
        <Alert severity="warning" sx={{ mb: 3 }} onClose={() => setPriceNotice(null)}>
          <AlertTitle>Revise o novo total</AlertTitle>
          {priceNotice}
        </Alert>
      )}

      {checkoutError && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setCheckoutError(null)}>
          <AlertTitle>Compra sem confirmação</AlertTitle>
          {checkoutError.message}
          {checkoutError.cartAdjusted
            ? ' Ajustamos o carrinho ao estoque atual.'
            : ' Se o erro persistir, confira o histórico antes de tentar novamente.'}
        </Alert>
      )}

      {items.length === 0 ? (
        <EmptyState
          emoji="🧺"
          title="Seu carrinho está vazio"
          description="Explore o catálogo e adicione produtos para fazer sua compra."
          action={
            <Button component={Link} href="/" variant="contained">
              Ver produtos
            </Button>
          }
        />
      ) : (
        <Grid container spacing={3} alignItems="flex-start">
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper variant="outlined" sx={{ px: { xs: 2, sm: 3 }, py: 1 }}>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }} aria-label="Itens do carrinho">
                {items.map((item) => (
                  <CartItemRow key={item.productId} item={item} />
                ))}
              </Box>
            </Paper>
            <Button color="error" sx={{ mt: 1.5 }} onClick={() => dispatch(clearCart())}>
              Esvaziar carrinho
            </Button>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Paper variant="outlined" sx={{ p: 3, position: { md: 'sticky' }, top: { md: 96 } }}>
              <Typography variant="h6" component="h2" gutterBottom>
                Resumo
              </Typography>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">
                    {count} {count === 1 ? 'item' : 'itens'}
                  </Typography>
                  <Typography>{formatBRL(totalCents)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Entrega</Typography>
                  <Typography color="success.main" sx={{ fontWeight: 600 }}>
                    Grátis
                  </Typography>
                </Stack>
              </Stack>
              <Divider sx={{ my: 2 }} />
              <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                <Typography sx={{ fontWeight: 700 }}>Total</Typography>
                <Typography sx={{ fontWeight: 800, fontSize: 26, color: 'primary.main' }} data-testid="cart-total">
                  {formatBRL(totalCents)}
                </Typography>
              </Stack>
              <Button
                fullWidth
                size="large"
                variant="contained"
                sx={{ mt: 2.5, py: 1.4 }}
                onClick={handleCheckout}
                disabled={isLoading}
                startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <LockOutlined />}
              >
                {isLoading ? 'Finalizando...' : 'Finalizar compra'}
              </Button>
              <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1.5, textAlign: 'center' }}>
                O valor final é calculado e conferido pelo servidor.
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      <OrderSuccessDialog order={confirmedOrder} onClose={() => setConfirmedOrder(null)} />
    </>
  );
}
