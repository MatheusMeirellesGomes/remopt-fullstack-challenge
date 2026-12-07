'use client';

import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { removeFromCart, updateQuantity } from '@/store/cartSlice';
import { useAppDispatch } from '@/store/hooks';
import type { CartItem } from '@/types';
import { getCategoryStyle } from '@/utils/categories';
import { formatBRL } from '@/utils/money';
import { QuantitySelector } from './QuantitySelector';

/** Uma linha do carrinho: produto, preço unitário, quantidade, subtotal e remover. */
export function CartItemRow({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();
  const { emoji, gradient } = getCategoryStyle(item.category);
  const subtotal = item.priceCents * item.quantity;

  return (
    <Stack
      component="li"
      direction="row"
      spacing={2}
      alignItems="center"
      sx={{ py: 2.25, borderBottom: '1px solid', borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}
    >
      <Box
        aria-hidden
        sx={{ width: 64, height: 64, flexShrink: 0, borderRadius: 3, background: gradient, display: 'grid', placeItems: 'center', fontSize: 30 }}
      >
        {emoji}
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700 }} noWrap title={item.name}>
          {item.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {formatBRL(item.priceCents)} cada · {item.stock} em estoque
        </Typography>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mt: 1, display: { xs: 'flex', sm: 'none' } }}>
          <QuantitySelector
            value={item.quantity}
            max={item.stock}
            onChange={(quantity) => dispatch(updateQuantity({ productId: item.productId, quantity }))}
            label={`Quantidade de ${item.name}`}
          />
        </Stack>
      </Box>

      <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
        <QuantitySelector
          value={item.quantity}
          max={item.stock}
          onChange={(quantity) => dispatch(updateQuantity({ productId: item.productId, quantity }))}
          label={`Quantidade de ${item.name}`}
        />
      </Box>

      <Box sx={{ textAlign: 'right', minWidth: 92 }}>
        <Typography variant="caption" color="text.secondary" component="p">
          Subtotal
        </Typography>
        <Typography sx={{ fontWeight: 800 }} data-testid={`subtotal-${item.productId}`}>
          {formatBRL(subtotal)}
        </Typography>
      </Box>

      <Tooltip title="Remover do carrinho">
        <IconButton aria-label={`Remover ${item.name} do carrinho`} onClick={() => dispatch(removeFromCart(item.productId))}>
          <DeleteOutline />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}
