'use client';

import {
  Alert,
  Autocomplete,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState, type FormEvent } from 'react';
import { getErrorMessage, useCreateProductMutation, useUpdateProductMutation } from '@/services/api';
import { useAppDispatch } from '@/store/hooks';
import { notify } from '@/store/notificationSlice';
import type { Product } from '@/types';
import { CATEGORIES } from '@/utils/categories';
import { mealGroupLabels, type MealGroup } from '@/utils/mealBasket';
import { centsToInput, parseBRLToCents } from '@/utils/money';

interface ProductFormDialogProps {
  open: boolean;
  /** Produto a editar; null = cadastro de um novo */
  product: Product | null;
  onClose: () => void;
}

interface FormState {
  name: string;
  category: string;
  mealGroup: MealGroup | '';
  price: string;
  stock: string;
  description: string;
}

const emptyForm: FormState = { name: '', category: 'Mercearia', mealGroup: '', price: '', stock: '0', description: '' };

/** Valida no frontend para dar feedback rápido (o backend valida de novo). */
function validate(form: FormState) {
  const errors: Partial<Record<keyof FormState, string>> = {};
  if (form.name.trim().length < 2) errors.name = 'Informe um nome com pelo menos 2 letras.';
  if (form.category.trim().length < 2) errors.category = 'Informe a categoria.';
  const priceCents = parseBRLToCents(form.price);
  if (priceCents === null) errors.price = 'Use o formato 12,90.';
  const stock = Number(form.stock);
  if (form.stock.trim() === '' || !Number.isInteger(stock) || stock < 0) errors.stock = 'Estoque deve ser um número inteiro ≥ 0.';
  return { errors, priceCents, stock };
}

/** Formulário de cadastro/edição de produto do painel admin. */
export function ProductFormDialog({ open, product, onClose }: ProductFormDialogProps) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [createProduct, createState] = useCreateProductMutation();
  const [updateProduct, updateState] = useUpdateProductMutation();
  const saving = createState.isLoading || updateState.isLoading;

  // Preenche o formulário toda vez que o diálogo abre
  useEffect(() => {
    if (!open) return;
    setTouched(false);
    setServerError(null);
    setForm(
      product
        ? {
            name: product.name,
            category: product.category,
            mealGroup: product.mealGroup ?? '',
            price: centsToInput(product.priceCents),
            stock: String(product.stock),
            description: product.description ?? '',
          }
        : emptyForm,
    );
  }, [open, product]);

  const { errors, priceCents, stock } = validate(form);
  const showErrors = touched;

  const set = (field: keyof FormState) => (value: string) => setForm((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    setServerError(null);
    if (Object.keys(errors).length > 0 || priceCents === null) return;

    const data = {
      name: form.name.trim(),
      category: form.category.trim(),
      mealGroup: form.mealGroup || null,
      description: form.description.trim() || null,
      priceCents,
      stock,
    };

    try {
      if (product) {
        await updateProduct({ id: product.id, data }).unwrap();
        dispatch(notify(`Produto "${data.name}" atualizado.`));
      } else {
        await createProduct(data).unwrap();
        dispatch(notify(`Produto "${data.name}" cadastrado.`));
      }
      onClose();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{product ? 'Editar produto' : 'Novo produto'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {serverError && <Alert severity="error">{serverError}</Alert>}
            <TextField
              label="Nome"
              value={form.name}
              onChange={(e) => set('name')(e.target.value)}
              error={showErrors && Boolean(errors.name)}
              helperText={showErrors && errors.name}
              required
              autoFocus
              slotProps={{ htmlInput: { maxLength: 120 } }}
            />
            <Autocomplete
              freeSolo
              options={CATEGORIES}
              value={form.category}
              onInputChange={(_e, value) => set('category')(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Categoria"
                  required
                  error={showErrors && Boolean(errors.category)}
                  helperText={showErrors && errors.category}
                />
              )}
            />
            <TextField
              select
              label="Grupo nas cestas"
              value={form.mealGroup || 'none'}
              onChange={(event) => setForm((current) => ({
                ...current,
                mealGroup: event.target.value === 'none' ? '' : event.target.value as MealGroup,
              }))}
            >
              <MenuItem value="none">Fora das recomendações</MenuItem>
              {Object.entries(mealGroupLabels).map(([group, label]) => (
                <MenuItem key={group} value={group}>{label}</MenuItem>
              ))}
            </TextField>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Preço"
                value={form.price}
                onChange={(e) => set('price')(e.target.value)}
                error={showErrors && Boolean(errors.price)}
                helperText={(showErrors && errors.price) || 'Ex.: 12,90'}
                required
                fullWidth
                slotProps={{
                  htmlInput: { inputMode: 'decimal' },
                  input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> },
                }}
              />
              <TextField
                label="Estoque"
                type="number"
                value={form.stock}
                onChange={(e) => set('stock')(e.target.value)}
                error={showErrors && Boolean(errors.stock)}
                helperText={(showErrors && errors.stock) || 'Unidades disponíveis'}
                required
                fullWidth
                slotProps={{ htmlInput: { min: 0, step: 1 } }}
              />
            </Stack>
            <TextField
              label="Descrição (opcional)"
              value={form.description}
              onChange={(e) => set('description')(e.target.value)}
              multiline
              minRows={2}
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}>
            {product ? 'Salvar alterações' : 'Cadastrar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
