'use client';

import Search from '@mui/icons-material/Search';
import {
  Alert,
  Box,
  Button,
  Grid,
  InputAdornment,
  MenuItem,
  Pagination,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { Hero } from '@/components/Hero';
import { ProductCard } from '@/components/ProductCard';
import { ProductGridSkeleton } from '@/components/ProductGridSkeleton';
import { useDebounce } from '@/hooks/useDebounce';
import { getErrorMessage, useGetProductCategoriesQuery, useGetProductsQuery } from '@/services/api';
import { syncWithProducts } from '@/store/cartSlice';
import { useAppDispatch } from '@/store/hooks';

// 12 por página: os 14 produtos de exemplo ocupam 2 páginas (mostra a paginação)
const PAGE_SIZE = 12;

/** Página inicial: catálogo com busca por nome e paginação. */
export default function CatalogPage() {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search.trim());

  const { data: categories } = useGetProductCategoriesQuery();
  const { currentData: data, isLoading, isFetching, isError, error, refetch } = useGetProductsQuery({
    search: debouncedSearch || undefined,
    category: category || undefined,
    page,
    limit: PAGE_SIZE,
  });

  // Nova busca sempre volta para a página 1
  useEffect(() => setPage(1), [debouncedSearch]);

  // Mantém preço/estoque do carrinho atualizados com o que veio do backend
  useEffect(() => {
    if (data?.data) dispatch(syncWithProducts(data.data));
  }, [data, dispatch]);

  return (
    <>
      <Hero />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" component="h2">
            Produtos
          </Typography>
          <Typography color="text.secondary" aria-live="polite">
            {data ? `${data.pagination.total} ${data.pagination.total === 1 ? 'produto encontrado' : 'produtos encontrados'}` : ' '}
          </Typography>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <TextField
            select
            size="small"
            label="Categoria"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">Todas</MenuItem>
            {category && !categories?.includes(category) && <MenuItem value={category}>{category}</MenuItem>}
            {categories?.map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
          </TextField>
          <TextField
            size="small"
            type="search"
            placeholder="Buscar por nome..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ width: { xs: '100%', sm: 320 }, '& .MuiOutlinedInput-root': { borderRadius: 999, bgcolor: 'background.paper' } }}
            slotProps={{
              htmlInput: { 'aria-label': 'Buscar produtos por nome' },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Stack>
      </Stack>

      {isError && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Tentar de novo
            </Button>
          }
        >
          {getErrorMessage(error)}
        </Alert>
      )}

      {(isLoading || (isFetching && !data)) && <ProductGridSkeleton count={PAGE_SIZE} />}

      {data && data.data.length === 0 && (
        <EmptyState
          emoji="🔎"
          title="Nenhum produto encontrado"
          description="Tente outro nome ou categoria."
          action={<Button onClick={() => {
            setSearch('');
            setCategory('');
            setPage(1);
          }}>Limpar filtros</Button>}
        />
      )}

      {data && data.data.length > 0 && (
        <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity .2s' }}>
          <Grid container spacing={3}>
            {data.data.map((product) => (
              <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <ProductCard product={product} />
              </Grid>
            ))}
          </Grid>

          {data.pagination.totalPages > 1 && (
            <Stack alignItems="center" sx={{ mt: 5 }}>
              <Pagination
                count={data.pagination.totalPages}
                page={page}
                onChange={(_event, value) => {
                  setPage(value);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                color="primary"
                shape="rounded"
                size="large"
              />
            </Stack>
          )}
        </Box>
      )}
    </>
  );
}
