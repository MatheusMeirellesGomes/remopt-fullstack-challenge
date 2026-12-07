import { Chip } from '@mui/material';
import { getStockStatus } from '@/utils/categories';

/** Indicador de estoque: verde (ok), laranja (poucas unidades) ou vermelho (esgotado). */
export function StockChip({ stock, size = 'small' }: { stock: number; size?: 'small' | 'medium' }) {
  const status = getStockStatus(stock);
  return (
    <Chip
      size={size}
      label={status.label}
      color={status.color}
      variant={stock === 0 ? 'filled' : 'outlined'}
      sx={{ borderRadius: 2 }}
    />
  );
}
