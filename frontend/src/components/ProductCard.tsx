'use client';

import AddShoppingCart from '@mui/icons-material/AddShoppingCart';
import { Box, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { addToCart, selectQuantityInCart } from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { notify } from '@/store/notificationSlice';
import type { Product } from '@/types';
import { getCategoryStyle } from '@/utils/categories';
import { formatBRL } from '@/utils/money';
import { getProductImage } from '@/utils/productImages';
import { QuantitySelector } from './QuantitySelector';
import { StockChip } from './StockChip';

/** Card de um produto do catálogo, com escolha de quantidade e botão de adicionar. */
export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const inCart = useAppSelector(selectQuantityInCart(product.id));
  const [quantity, setQuantity] = useState(1);

  const soldOut = product.stock === 0;
  // Quanto ainda dá para adicionar, descontando o que já está no carrinho
  const available = Math.max(0, product.stock - inCart);
  const canAdd = !soldOut && available > 0;
  const image = getProductImage(product.name);
  const { emoji, gradient } = getCategoryStyle(product.category);

  const handleAdd = () => {
    const amount = Math.min(quantity, available);
    dispatch(addToCart({ product, quantity: amount }));
    dispatch(notify(`${amount}× ${product.name} adicionado ao carrinho`));
    setQuantity(1);
  };

  return (
    <Card
      component="article"
      aria-label={product.name}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform .2s ease, box-shadow .2s ease',
        '&:hover': { transform: soldOut ? 'none' : 'translateY(-3px)', boxShadow: soldOut ? 'none' : '0 12px 28px rgba(31,77,58,.12)' },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          height: { xs: 120, sm: 150 },
          background: image ? '#c5a485' : gradient,
          display: 'grid',
          placeItems: 'center',
          filter: soldOut ? 'grayscale(0.9)' : 'none',
        }}
      >
        {image ? (
          <Box
            component="img"
            src={image}
            alt=""
            loading="lazy"
            decoding="async"
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 58%' }}
          />
        ) : (
          <Box component="span" aria-hidden sx={{ fontSize: 64, lineHeight: 1, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.12))' }}>
            {emoji}
          </Box>
        )}
        <Chip
          label={product.category}
          size="small"
          sx={{ position: 'absolute', top: 12, left: 12, bgcolor: 'rgba(255,255,255,.85)', backdropFilter: 'blur(4px)' }}
        />
        {soldOut && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'rgba(250,246,239,.45)',
            }}
          >
            <Typography
              sx={{
                bgcolor: 'error.main',
                color: '#fff',
                px: 2,
                py: 0.5,
                borderRadius: 999,
                fontWeight: 800,
                letterSpacing: '.08em',
                textTransform: 'uppercase',
                fontSize: 13,
              }}
            >
              Esgotado
            </Typography>
          </Box>
        )}
      </Box>

      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.25, p: 2.5 }}>
        <Typography variant="h6" component="h3" sx={{ fontSize: 17, lineHeight: 1.3 }}>
          {product.name}
        </Typography>
        {product.description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
          >
            {product.description}
          </Typography>
        )}

        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 'auto', pt: 1 }}>
          <Typography sx={{ fontSize: 22, fontWeight: 800, color: 'primary.main' }}>
            {formatBRL(product.priceCents)}
          </Typography>
          <StockChip stock={product.stock} />
        </Stack>

        {inCart > 0 && (
          <Typography variant="caption" color="text.secondary">
            {inCart} no carrinho{available === 0 ? ' · limite do estoque atingido' : ''}
          </Typography>
        )}

        <Stack direction="row" spacing={1} alignItems="center">
          <QuantitySelector
            value={Math.min(quantity, Math.max(available, 1))}
            max={Math.max(available, 1)}
            onChange={setQuantity}
            disabled={!canAdd}
            label={`Quantidade de ${product.name}`}
          />
          <Button
            fullWidth
            variant="contained"
            startIcon={<AddShoppingCart />}
            disabled={!canAdd}
            onClick={handleAdd}
          >
            {soldOut ? 'Esgotado' : canAdd ? 'Adicionar' : 'No limite'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
