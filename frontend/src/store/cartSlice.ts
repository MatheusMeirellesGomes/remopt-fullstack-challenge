import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, Product } from '@/types';

/**
 * Estado do carrinho. Fica só no frontend (o PDF permite) e é salvo no
 * localStorage para sobreviver a um F5 (ver cartStorage.ts).
 *
 * Regra principal: a quantidade fica sempre entre 1 e o estoque conhecido.
 * O backend confere de novo na hora da compra: o frontend só ajuda o usuário.
 */
export interface CartState {
  items: CartItem[];
  /** true depois que o carrinho salvo foi carregado do localStorage */
  hydrated: boolean;
}

const initialState: CartState = { items: [], hydrated: false };

function clamp(quantity: number, stock: number) {
  return Math.max(1, Math.min(Math.floor(quantity), stock));
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    /** Adiciona um produto (ou soma à quantidade se já estiver no carrinho). */
    addToCart(state, action: PayloadAction<{ product: Product; quantity?: number }>) {
      const { product, quantity = 1 } = action.payload;
      if (product.stock <= 0 || quantity <= 0) return; // esgotado: não adiciona

      const existing = state.items.find((item) => item.productId === product.id);
      if (existing) {
        existing.stock = product.stock;
        existing.priceCents = product.priceCents;
        existing.quantity = clamp(existing.quantity + quantity, product.stock);
      } else {
        state.items.push({
          productId: product.id,
          name: product.name,
          category: product.category,
          priceCents: product.priceCents,
          stock: product.stock,
          quantity: clamp(quantity, product.stock),
        });
      }
    },

    /** Muda a quantidade de um item, respeitando o estoque. */
    updateQuantity(state, action: PayloadAction<{ productId: number; quantity: number }>) {
      const item = state.items.find((i) => i.productId === action.payload.productId);
      if (!item || Number.isNaN(action.payload.quantity)) return;
      item.quantity = clamp(action.payload.quantity, item.stock);
    },

    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.productId !== action.payload);
    },

    clearCart(state) {
      state.items = [];
    },

    /**
     * Atualiza preço e estoque dos itens com dados novos do backend.
     * Se o estoque caiu, a quantidade é reduzida; se zerou, o item sai do carrinho.
     */
    syncWithProducts(state, action: PayloadAction<Array<Pick<Product, 'id' | 'stock'> & Partial<Product>>>) {
      for (const product of action.payload) {
        const item = state.items.find((i) => i.productId === product.id);
        if (!item) continue;
        item.stock = product.stock;
        if (product.priceCents !== undefined) item.priceCents = product.priceCents;
        if (product.name !== undefined) item.name = product.name;
      }
      state.items = state.items
        .filter((item) => item.stock > 0)
        .map((item) => ({ ...item, quantity: clamp(item.quantity, item.stock) }));
    },

    /** Carrega o carrinho salvo no navegador (chamado uma vez ao abrir a página). */
    hydrateCart(state, action: PayloadAction<CartItem[]>) {
      state.items = action.payload;
      state.hydrated = true;
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  syncWithProducts,
  hydrateCart,
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;

// ---------- Selectors (leituras derivadas do estado) ----------
type WithCart = { cart: CartState };

export const selectCartItems = (state: WithCart) => state.cart.items;

export const selectCartCount = (state: WithCart) =>
  state.cart.items.reduce((total, item) => total + item.quantity, 0);

/** Total ESTIMADO (em centavos). O valor oficial é calculado pelo backend. */
export const selectCartTotalCents = (state: WithCart) =>
  state.cart.items.reduce((total, item) => total + item.priceCents * item.quantity, 0);

export const selectQuantityInCart = (productId: number) => (state: WithCart) =>
  state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0;
