import { Button } from '@mui/material';
import Link from 'next/link';
import { EmptyState } from '@/components/EmptyState';

export default function NotFound() {
  return (
    <EmptyState
      emoji="🥕"
      title="Página não encontrada"
      description="Essa prateleira está vazia. Volte para o catálogo."
      action={<Button component={Link} href="/" variant="contained">Ir para o catálogo</Button>}
    />
  );
}
