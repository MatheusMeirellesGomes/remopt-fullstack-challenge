'use client';

import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import { Box, Button, Dialog, DialogActions, DialogContent, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import type { Order } from '@/types';
import { formatBRL } from '@/utils/money';

/** Confirmação exibida depois de uma compra feita com sucesso. */
export function OrderSuccessDialog({ order, onClose }: { order: Order | null; onClose: () => void }) {
  return (
    <Dialog open={Boolean(order)} onClose={onClose} maxWidth="xs" fullWidth aria-labelledby="order-success-title">
      {order && (
        <>
          <DialogContent sx={{ textAlign: 'center', pt: 4 }}>
            <CheckCircleRounded color="success" sx={{ fontSize: 64 }} />
            <Typography id="order-success-title" variant="h5" component="h2" sx={{ mt: 1 }}>
              Compra confirmada!
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Pedido nº {order.id} registrado com sucesso.
            </Typography>
            <Box sx={{ mt: 3, p: 2, borderRadius: 3, bgcolor: 'background.default', textAlign: 'left' }}>
              <Stack spacing={0.75}>
                {order.items.map((item) => (
                  <Stack key={item.id} direction="row" justifyContent="space-between" spacing={2}>
                    <Typography variant="body2">
                      {item.quantity}× {item.productName}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {formatBRL(item.subtotalCents)}
                    </Typography>
                  </Stack>
                ))}
                <Stack direction="row" justifyContent="space-between" sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography sx={{ fontWeight: 800 }}>Total pago</Typography>
                  <Typography sx={{ fontWeight: 800 }}>{formatBRL(order.totalCents)}</Typography>
                </Stack>
              </Stack>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 1, gap: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
            <Button component={Link} href="/pedidos" fullWidth variant="outlined" onClick={onClose}>
              Ver minhas compras
            </Button>
            <Button component={Link} href="/" fullWidth variant="contained" onClick={onClose} sx={{ ml: '0 !important' }}>
              Continuar comprando
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
