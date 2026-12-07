'use client';

import Add from '@mui/icons-material/Add';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Search from '@mui/icons-material/Search';
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { ProductFormDialog } from '@/components/ProductFormDialog';
import { StockChip } from '@/components/StockChip';
import { useDebounce } from '@/hooks/useDebounce';
import { getErrorMessage, useGetProductsQuery } from '@/services/api';
import type { Product } from '@/types';
import { formatBRL } from '@/utils/money';

/** Painel administrativo simples: listar, cadastrar e editar produtos. */
export default function AdminPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0); // TablePagination do MUI começa em 0
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const debouncedSearch = useDebounce(search.trim());

  const { data, isFetching, isError, error } = useGetProductsQuery({
    search: debouncedSearch || undefined,
    page: page + 1,
    limit: rowsPerPage,
  });

  useEffect(() => setPage(0), [debouncedSearch]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (product: Product) => {
    setEditing(product);
    setDialogOpen(true);
  };

  return (
    <>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'flex-end' }} spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 30, md: 40 } }}>
            Painel administrativo
          </Typography>
          <Typography color="text.secondary">Cadastre produtos e ajuste preços e estoques.</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
          Novo produto
        </Button>
      </Stack>

      <Alert severity="info" sx={{ mb: 3 }}>
        Área sem login para fins de demonstração do teste técnico (ver README).
      </Alert>

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box sx={{ p: 2 }}>
          <TextField
            type="search"
            placeholder="Buscar produto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: { xs: '100%', sm: 320 } }}
            slotProps={{
              htmlInput: { 'aria-label': 'Buscar produto no painel' },
              input: { startAdornment: <InputAdornment position="start"><Search /></InputAdornment> },
            }}
          />
        </Box>
        {isFetching && <LinearProgress />}
        {isError && <Alert severity="error" sx={{ m: 2 }}>{getErrorMessage(error)}</Alert>}

        <TableContainer>
          <Table aria-label="Produtos cadastrados">
            <TableHead>
              <TableRow>
                <TableCell>Produto</TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Categoria</TableCell>
                <TableCell align="right">Preço</TableCell>
                <TableCell>Estoque</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data?.data.map((product) => (
                <TableRow key={product.id} hover>
                  <TableCell>
                    <Typography sx={{ fontWeight: 600 }}>{product.name}</Typography>
                    <Typography variant="caption" color="text.secondary">#{product.id}</Typography>
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{product.category}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatBRL(product.priceCents)}</TableCell>
                  <TableCell><StockChip stock={product.stock} /></TableCell>
                  <TableCell align="right">
                    <Tooltip title="Editar">
                      <IconButton aria-label={`Editar ${product.name}`} onClick={() => openEdit(product)}>
                        <EditOutlined />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {data && data.data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    Nenhum produto encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={data?.pagination.total ?? 0}
          page={page}
          onPageChange={(_e, value) => setPage(value)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(Number(e.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Por página"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
        />
      </Paper>

      <ProductFormDialog open={dialogOpen} product={editing} onClose={() => setDialogOpen(false)} />
    </>
  );
}
