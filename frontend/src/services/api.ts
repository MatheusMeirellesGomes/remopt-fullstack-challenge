import { createApi, fetchBaseQuery, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type {
  ApiErrorBody,
  CreateOrderInput,
  Order,
  Product,
  ProductInput,
  ProductListParams,
  ProductListResponse,
} from '@/types';

/**
 * Endereço da API. Variáveis NEXT_PUBLIC_* vão para o código do navegador
 * no momento do build (no Docker, definida como build arg).
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

/**
 * RTK Query: camada de comunicação com o backend.
 * Cada "endpoint" vira um hook (useGetProductsQuery, useCreateOrderMutation...)
 * que cuida de loading, erro e cache.
 *
 * As "tags" ligam consultas e mutações: quando uma compra é criada,
 * as tags Product e Order são invalidadas e a lista de produtos é buscada
 * de novo (assim o estoque exibido é atualizado sozinho).
 */
export const marketApi = createApi({
  reducerPath: 'marketApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  tagTypes: ['Product', 'Order'],
  endpoints: (builder) => ({
    getProducts: builder.query<ProductListResponse, ProductListParams>({
      query: ({ search, category, page = 1, limit = 12 }) => ({
        url: '/products',
        params: { page, limit, ...(search ? { search } : {}), ...(category ? { category } : {}) },
      }),
      providesTags: ['Product'],
    }),
    getProductCategories: builder.query<string[], void>({
      query: () => '/products/categories',
      providesTags: ['Product'],
    }),
    getMealProducts: builder.query<Product[], void>({
      query: () => '/products/meal-options',
      providesTags: ['Product'],
    }),
    getReorderProducts: builder.query<Record<number, Product>, number[]>({
      async queryFn(ids, _api, _extraOptions, fetchProduct) {
        const responses = await Promise.all(
          ids.map((id) => fetchProduct(`/products/${id}`)),
        );
        const products: Record<number, Product> = {};
        for (const response of responses) {
          if (response.error?.status === 404) continue;
          if (response.error) return { error: response.error };
          const product = response.data as Product;
          products[product.id] = product;
        }
        return { data: products };
      },
      providesTags: ['Product'],
    }),
    createProduct: builder.mutation<Product, ProductInput>({
      query: (body) => ({ url: '/products', method: 'POST', body }),
      invalidatesTags: ['Product'],
    }),
    updateProduct: builder.mutation<Product, { id: number; data: Partial<ProductInput> }>({
      query: ({ id, data }) => ({ url: `/products/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Product'],
    }),
    getOrders: builder.query<Order[], void>({
      query: () => '/orders',
      providesTags: ['Order'],
    }),
    createOrder: builder.mutation<Order, CreateOrderInput>({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Product', 'Order'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductCategoriesQuery,
  useGetReorderProductsQuery,
  useLazyGetMealProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useGetOrdersQuery,
  useCreateOrderMutation,
} = marketApi;

/** Extrai uma mensagem legível de qualquer erro do RTK Query. */
export function getErrorMessage(error: unknown): string {
  const fetchError = error as FetchBaseQueryError | undefined;
  if (fetchError && 'status' in fetchError) {
    if (fetchError.status === 'FETCH_ERROR') {
      return 'Não foi possível conectar à API. Verifique se o backend está rodando.';
    }
    const body = fetchError.data as ApiErrorBody | undefined;
    if (body?.error?.message) return body.error.message;
  }
  return 'Algo deu errado. Tente novamente.';
}

/** Detalhes do erro 409 de estoque insuficiente (ver backend/orderService). */
export function getOutOfStockDetails(error: unknown) {
  const body = (error as FetchBaseQueryError | undefined)?.data as ApiErrorBody | undefined;
  if (body?.error?.code !== 'INSUFFICIENT_STOCK') return [];
  const details = body.error.details as {
    products?: Array<{ productId: number; name: string; requested: number; available: number }>;
  };
  return details?.products ?? [];
}

/** Preços de referência devolvidos quando o total mudou antes de confirmar. */
export function getUpdatedPrices(error: unknown) {
  const body = (error as FetchBaseQueryError | undefined)?.data as ApiErrorBody | undefined;
  if (body?.error?.code !== 'PRICE_CHANGED') return [];
  const details = body.error.details as { products?: Array<Pick<Product, 'id' | 'stock' | 'priceCents'>> };
  return details?.products ?? [];
}
