import {
  addToCart,
  cartReducer,
  clearCart,
  removeFromCart,
  selectCartCount,
  selectCartTotalCents,
  syncWithProducts,
  updateQuantity,
  type CartState,
} from '@/store/cartSlice';
import { buildProduct } from './test-utils';

const empty: CartState = { items: [], hydrated: true };
const cafe = buildProduct({ id: 1, priceCents: 1890, stock: 5 });
const bala = buildProduct({ id: 2, name: 'Bala', priceCents: 10, stock: 100 });
const chiclete = buildProduct({ id: 3, name: 'Chiclete', priceCents: 20, stock: 100 });

describe('cartSlice', () => {
  it('adiciona um produto com a quantidade escolhida', () => {
    const state = cartReducer(empty, addToCart({ product: cafe, quantity: 2 }));
    expect(state.items).toEqual([
      expect.objectContaining({ productId: 1, quantity: 2, priceCents: 1890, stock: 5 }),
    ]);
  });

  it('soma a quantidade quando o produto já está no carrinho', () => {
    let state = cartReducer(empty, addToCart({ product: cafe, quantity: 2 }));
    state = cartReducer(state, addToCart({ product: cafe, quantity: 1 }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(3);
  });

  it('nunca passa do estoque disponível', () => {
    let state = cartReducer(empty, addToCart({ product: cafe, quantity: 4 }));
    state = cartReducer(state, addToCart({ product: cafe, quantity: 4 }));
    expect(state.items[0].quantity).toBe(5);

    state = cartReducer(state, updateQuantity({ productId: 1, quantity: 99 }));
    expect(state.items[0].quantity).toBe(5);
  });

  it('não adiciona produto esgotado', () => {
    const state = cartReducer(empty, addToCart({ product: buildProduct({ stock: 0 }) }));
    expect(state.items).toHaveLength(0);
  });

  it('quantidade mínima é 1', () => {
    let state = cartReducer(empty, addToCart({ product: cafe, quantity: 3 }));
    state = cartReducer(state, updateQuantity({ productId: 1, quantity: 0 }));
    expect(state.items[0].quantity).toBe(1);
    state = cartReducer(state, updateQuantity({ productId: 1, quantity: -4 }));
    expect(state.items[0].quantity).toBe(1);
  });

  it('remove um item e esvazia o carrinho', () => {
    let state = cartReducer(empty, addToCart({ product: cafe }));
    state = cartReducer(state, addToCart({ product: bala }));
    state = cartReducer(state, removeFromCart(1));
    expect(state.items.map((i) => i.productId)).toEqual([2]);
    state = cartReducer(state, clearCart());
    expect(state.items).toEqual([]);
  });

  it('calcula total e quantidade de itens em centavos (0,10 + 0,20 = 0,30)', () => {
    let state = cartReducer(empty, addToCart({ product: bala }));
    state = cartReducer(state, addToCart({ product: chiclete }));
    expect(selectCartTotalCents({ cart: state })).toBe(30);
    expect(selectCartCount({ cart: state })).toBe(2);
  });

  it('ajusta o carrinho quando o estoque do backend diminui ou zera', () => {
    let state = cartReducer(empty, addToCart({ product: cafe, quantity: 5 }));
    state = cartReducer(state, addToCart({ product: bala, quantity: 3 }));

    state = cartReducer(state, syncWithProducts([{ id: 1, stock: 2 }, { id: 2, stock: 0 }]));

    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toMatchObject({ productId: 1, quantity: 2, stock: 2 });
  });
});
