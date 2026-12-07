import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductCard } from '@/components/ProductCard';
import { buildProduct, renderWithProviders } from './test-utils';

describe('<ProductCard />', () => {
  it('mostra nome, preço e estoque', () => {
    renderWithProviders(<ProductCard product={buildProduct({ name: 'Arroz 1kg', priceCents: 899, stock: 40 })} />);

    expect(screen.getByRole('heading', { name: 'Arroz 1kg' })).toBeInTheDocument();
    expect(screen.getByText(/8,99/)).toBeInTheDocument();
    expect(screen.getByText('40 em estoque')).toBeInTheDocument();
  });

  it('produto sem estoque aparece como "Esgotado" e não pode ser adicionado', () => {
    renderWithProviders(<ProductCard product={buildProduct({ stock: 0 })} />);

    expect(screen.getAllByText('Esgotado').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /esgotado/i })).toBeDisabled();
  });

  it('adiciona ao carrinho a quantidade escolhida', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<ProductCard product={buildProduct({ id: 9, stock: 5 })} />);

    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade' }));
    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade' }));
    await user.click(screen.getByRole('button', { name: /adicionar/i }));

    expect(store.getState().cart.items).toEqual([expect.objectContaining({ productId: 9, quantity: 3 })]);
    expect(screen.getByText('3 no carrinho')).toBeInTheDocument();
  });

  it('não deixa escolher mais do que o estoque', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={buildProduct({ stock: 2 })} />);

    const plus = screen.getByRole('button', { name: 'Aumentar quantidade' });
    await user.click(plus);
    expect(plus).toBeDisabled();
  });

  it('desabilita o botão quando o carrinho já tem todo o estoque', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={buildProduct({ stock: 1 })} />);

    await user.click(screen.getByRole('button', { name: /adicionar/i }));

    expect(screen.getByRole('button', { name: /no limite/i })).toBeDisabled();
  });
});
