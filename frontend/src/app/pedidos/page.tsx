'use client';

import { Alert, Box, Button, Paper, Skeleton, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { OrderCard } from '@/components/OrderCard';
import { ReorderDialog } from '@/components/ReorderDialog';
import { getErrorMessage, useGetOrdersQuery } from '@/services/api';
import type { Order } from '@/types';
import { formatBRL } from '@/utils/money';

/** Histórico de compras: data, total e itens de cada compra. */
export default function OrdersPage() {
  const [reorder, setReorder] = useState<Order | null>(null);
  const { data: orders, isLoading, isError, error, refetch } = useGetOrdersQuery();

  const totalSpent = orders?.reduce((total, order) => total + order.totalCents, 0) ?? 0;

  return (
    <>
      <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 30, md: 40 } }}>
        Minhas compras
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Histórico de todas as compras finalizadas, da mais recente para a mais antiga.
      </Typography>

      {isError && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Tentar de novo</Button>}>
          {getErrorMessage(error)}
        </Alert>
      )}

      {isLoading && (
        <Stack spacing={2}>
          {[1, 2, 3].map((key) => (
            <Skeleton key={key} variant="rounded" height={84} sx={{ borderRadius: 5 }} />
          ))}
        </Stack>
      )}

      {orders && orders.length === 0 && (
        <EmptyState
          emoji="🧾"
          title="Nenhuma compra ainda"
          description="Quando você finalizar uma compra, ela aparece aqui com data, itens e valores."
          action={
            <Button component={Link} href="/" variant="contained">
              Começar a comprar
            </Button>
          }
        />
      )}

      {orders && orders.length > 0 && (
        <>
          <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
            <Paper variant="outlined" sx={{ p: 2, px: 3, flex: { xs: 1, sm: 'none' } }}>
              <Typography variant="caption" color="text.secondary">Compras</Typography>
              <Typography sx={{ fontWeight: 800, fontSize: 24 }}>{orders.length}</Typography>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, px: 3, flex: { xs: 1, sm: 'none' } }}>
              <Typography variant="caption" color="text.secondary">Total gasto</Typography>
              <Typography sx={{ fontWeight: 800, fontSize: 24 }}>{formatBRL(totalSpent)}</Typography>
            </Paper>
          </Stack>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {orders.map((order, index) => (
              <OrderCard key={order.id} order={order} defaultExpanded={index === 0} onReorder={setReorder} />
            ))}
          </Box>
        </>
      )}
      {reorder && <ReorderDialog order={reorder} onClose={() => setReorder(null)} />}
    </>
  );
}
