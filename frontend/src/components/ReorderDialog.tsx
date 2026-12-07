'use client';

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { getErrorMessage, useGetReorderProductsQuery } from '@/services/api';
import { addToCart, selectCartItems } from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { Order } from '@/types';
import { formatBRL } from '@/utils/money';

export function ReorderDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const cart = useAppSelector(selectCartItems);
  const hydrated = useAppSelector((state) => state.cart.hydrated);
  const { data, isFetching, isError, error, refetch } = useGetReorderProductsQuery(
    order.items.map((item) => item.productId),
    { refetchOnMountOrArgChange: true },
  );

  const lines = order.items.map((item) => {
    const product = data?.[item.productId];
    const inCart = cart.find((entry) => entry.productId === item.productId)?.quantity ?? 0;
    const remaining = Math.max(0, (product?.stock ?? 0) - inCart);
    const quantity = Math.min(item.quantity, remaining);
    return { item, product, inCart, quantity };
  });
  const total = lines.reduce((sum, { product, quantity }) => sum + (product?.priceCents ?? 0) * quantity, 0);
  const hasItems = lines.some(({ quantity }) => quantity > 0);

  function addAvailableItems() {
    for (const { product, quantity } of lines) {
      if (product && quantity > 0) dispatch(addToCart({ product, quantity }));
    }
    onClose();
    router.push('/carrinho');
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="reorder-title">
      <DialogTitle id="reorder-title">Recomprar pedido nº {order.id}</DialogTitle>
      <DialogContent dividers>
        {isFetching || !hydrated ? (
          <Skeleton height={100} aria-label="Consultando preços e estoque" />
        ) : isError ? (
          <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Tentar de novo</Button>}>
            {getErrorMessage(error)}
          </Alert>
        ) : (
          <Stack spacing={2}>
            <Typography color="text.secondary">
              Revise os preços e as quantidades que podem ser adicionadas ao seu carrinho.
            </Typography>
            <Stack component="ul" spacing={2} divider={<Divider />} sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {lines.map(({ item, product, inCart, quantity }) => (
                <Box component="li" key={item.id}>
                  <Typography sx={{ fontWeight: 700 }}>{product?.name ?? item.productName}</Typography>
                  <Typography variant="body2">
                    Pedido anterior: {item.quantity} · Para adicionar: {quantity}
                  </Typography>
                  {product && (
                    <Typography variant="body2" color="text.secondary">
                      {formatBRL(product.priceCents)} por unidade
                      {product.priceCents !== item.unitPriceCents && ` (antes ${formatBRL(item.unitPriceCents)})`}
                    </Typography>
                  )}
                  {quantity < item.quantity && (
                    <Typography variant="body2" color="warning.dark">
                      {!product || product.stock === 0
                        ? 'Produto indisponível.'
                        : `Estoque atual: ${product.stock} un.${inCart ? ` Você já tem ${inCart} no carrinho.` : ''}`}
                    </Typography>
                  )}
                </Box>
              ))}
            </Stack>
            <Typography sx={{ fontWeight: 700 }}>Total dos itens a adicionar: {formatBRL(total)}</Typography>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          variant="contained"
          disabled={!hydrated || isFetching || isError || !hasItems}
          onClick={addAvailableItems}
        >
          Adicionar disponíveis
        </Button>
      </DialogActions>
    </Dialog>
  );
}
