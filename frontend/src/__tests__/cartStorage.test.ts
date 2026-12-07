import { addToCart, hydrateCart } from '@/store/cartSlice';
import { loadCart, saveCart } from '@/store/cartStorage';
import { makeStore } from '@/store';
import { buildProduct } from './test-utils';

describe('persistência do carrinho (localStorage)', () => {
  it('salva o carrinho quando ele muda e carrega de volta', () => {
    const store = makeStore();
    store.dispatch(hydrateCart([])); // simula a página terminando de carregar
    store.dispatch(addToCart({ product: buildProduct({ id: 7 }), quantity: 2 }));

    const saved = loadCart();
    expect(saved).toEqual([expect.objectContaining({ productId: 7, quantity: 2 })]);

    // "Recarregar a página": uma store nova recebe o carrinho salvo
    const reloaded = makeStore();
    reloaded.dispatch(hydrateCart(loadCart()));
    expect(reloaded.getState().cart.items[0]).toMatchObject({ productId: 7, quantity: 2 });
  });

  it('ignora dados inválidos salvos no navegador', () => {
    window.localStorage.setItem('quitanda:cart:v1', '{isso não é json');
    expect(loadCart()).toEqual([]);

    saveCart([{ productId: 1, name: 'ok', category: 'x', priceCents: 10, stock: 5, quantity: 1 }]);
    const raw = JSON.parse(window.localStorage.getItem('quitanda:cart:v1')!);
    raw.push({ productId: 'x', quantity: -1 });
    window.localStorage.setItem('quitanda:cart:v1', JSON.stringify(raw));
    expect(loadCart()).toHaveLength(1);
  });
});
