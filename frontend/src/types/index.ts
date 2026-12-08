import type { MealGroup } from '@/utils/mealBasket';

/** Tipos compartilhados: espelham o formato JSON devolvido pela API. */

export interface Product {
  id: number;
  name: string;
  description: string | null;
  category: string;
  mealGroup?: MealGroup | null;
  priceCents: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductListResponse {
  data: Product[];
  pagination: Pagination;
}

export interface ProductListParams {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export interface ProductInput {
  name: string;
  description?: string | null;
  category: string;
  mealGroup?: MealGroup | null;
  priceCents: number;
  stock: number;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
}

export interface Order {
  id: number;
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderInput {
  expectedTotalCents?: number;
  items: Array<{ productId: number; quantity: number }>;
}

/** Formato de erro padrão da API */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/** Item guardado no carrinho (só no frontend) */
export interface CartItem {
  productId: number;
  name: string;
  category: string;
  priceCents: number;
  /** Estoque conhecido quando o item foi atualizado pela última vez */
  stock: number;
  quantity: number;
}
