'use client';

import ReplayOutlined from '@mui/icons-material/ReplayOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { Order } from '@/types';
import { formatDateTime } from '@/utils/date';
import { formatBRL } from '@/utils/money';

/** Uma compra do histórico: cabeçalho com data/total e tabela de itens ao expandir. */
interface OrderCardProps {
  order: Order;
  defaultExpanded?: boolean;
  onReorder: (order: Order) => void;
}

export function OrderCard({ order, defaultExpanded = false, onReorder }: OrderCardProps) {
  const units = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <Accordion
      defaultExpanded={defaultExpanded}
      disableGutters
      elevation={0}
      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '20px !important', '&::before': { display: 'none' }, overflow: 'hidden' }}
    >
      <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: { xs: 2, sm: 3 }, py: 1 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }} alignItems={{ sm: 'center' }} sx={{ flex: 1, mr: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontWeight: 800 }}>Pedido nº {order.id}</Typography>
            <Typography variant="body2" color="text.secondary">
              {formatDateTime(order.createdAt)}
            </Typography>
          </Box>
          <Chip label={`${units} ${units === 1 ? 'unidade' : 'unidades'}`} size="small" variant="outlined" sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }} />
          <Typography sx={{ fontWeight: 800, fontSize: 20, color: 'primary.main', minWidth: 120, textAlign: { sm: 'right' } }}>
            {formatBRL(order.totalCents)}
          </Typography>
        </Stack>
      </AccordionSummary>
      <AccordionDetails sx={{ px: { xs: 1, sm: 3 }, pb: 2 }}>
        <TableContainer>
          <Table size="small" aria-label={`Itens do pedido ${order.id}`}>
            <TableHead>
              <TableRow>
                <TableCell>Produto</TableCell>
                <TableCell align="center">Qtd.</TableCell>
                <TableCell align="right">Preço unit.</TableCell>
                <TableCell align="right">Subtotal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.productName}</TableCell>
                  <TableCell align="center">{item.quantity}</TableCell>
                  <TableCell align="right">{formatBRL(item.unitPriceCents)}</TableCell>
                  <TableCell align="right">{formatBRL(item.subtotalCents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={3} sx={{ fontWeight: 800, color: 'text.primary', fontSize: 14 }}>
                  Total
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, color: 'text.primary', fontSize: 14 }}>
                  {formatBRL(order.totalCents)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
        <Button startIcon={<ReplayOutlined />} onClick={() => onReorder(order)} sx={{ mt: 2 }}>
          Comprar novamente
        </Button>
      </AccordionDetails>
    </Accordion>
  );
}
