import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartItemRow } from '@/components/CartItemRow';
import { useAppSelector } from '@/store/hooks';
import { renderWithProviders } from './test-utils';

/** Renderiza as linhas a partir da store, como na página do carrinho. */
function CartList() {
  const items = useAppSelector((state) => state.cart.items);
  return (
    <ul>
      {items.map((item) => (
        <CartItemRow key={item.productId} item={item} />
      ))}
    </ul>
  );
}

const preloaded = {
  cart: {
    hydrated: true,
    items: [{ productId: 1, name: 'Queijo minas', category: 'Laticínios', priceCents: 2450, stock: 3, quantity: 2 }],
  },
};

describe('<CartItemRow />', () => {
  it('mostra o subtotal do item (preço x quantidade)', () => {
    renderWithProviders(<CartList />, preloaded);
    expect(screen.getByTestId('subtotal-1')).toHaveTextContent('49,00');
  });

  it('altera a quantidade até o limite do estoque', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<CartList />, preloaded);

    const [plus] = screen.getAllByRole('button', { name: 'Aumentar quantidade' });
    await user.click(plus);
    expect(store.getState().cart.items[0].quantity).toBe(3);
    expect(screen.getByTestId('subtotal-1')).toHaveTextContent('73,50');
    expect(plus).toBeDisabled();
  });

  it('remove o item do carrinho', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<CartList />, preloaded);

    await user.click(screen.getByRole('button', { name: 'Remover Queijo minas do carrinho' }));
    expect(store.getState().cart.items).toEqual([]);
  });
});
