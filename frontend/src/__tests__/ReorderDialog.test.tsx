import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { ReorderDialog } from '@/components/ReorderDialog';
import type { Order } from '@/types';
import { buildProduct, renderWithProviders } from './test-utils';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

afterEach(() => vi.unstubAllGlobals());

it('só adiciona o saldo do estoque com o preço atual após confirmar a revisão', async () => {
  const arroz = buildProduct({ id: 1, name: 'Arroz', stock: 2, priceCents: 175 });
  vi.stubGlobal('fetch', vi.fn(async (request: Request) => {
    return request.url.endsWith('/1')
      ? Response.json(arroz)
      : Response.json({ error: { code: 'PRODUCT_NOT_FOUND' } }, { status: 404 });
  }));

  const order: Order = {
    id: 1,
    createdAt: arroz.createdAt,
    totalCents: 500,
    items: [
      { id: 1, orderId: 1, productId: 1, productName: 'Arroz', quantity: 3, unitPriceCents: 100, subtotalCents: 300 },
      { id: 2, orderId: 1, productId: 2, productName: 'Leite', quantity: 1, unitPriceCents: 200, subtotalCents: 200 },
    ],
  };
  const onClose = vi.fn();
  const user = userEvent.setup();
  const { store } = renderWithProviders(<ReorderDialog order={order} onClose={onClose} />, {
    cart: {
      hydrated: true,
      items: [{ productId: 1, name: 'Arroz', category: 'Mercearia', quantity: 1, stock: 5, priceCents: 100 }],
    },
  });

  expect(await screen.findByText('Pedido anterior: 3 · Para adicionar: 1')).toBeVisible();
  expect(screen.getByText(/1,75 por unidade.*antes.*1,00/)).toBeVisible();
  expect(screen.getByText('Produto indisponível.')).toBeVisible();
  expect(store.getState().cart.items[0].quantity).toBe(1);

  await user.click(screen.getByRole('button', { name: 'Adicionar disponíveis' }));

  expect(store.getState().cart.items).toEqual([
    expect.objectContaining({ productId: 1, quantity: 2, priceCents: 175 }),
  ]);
  expect(onClose).toHaveBeenCalledOnce();
  expect(push).toHaveBeenCalledWith('/carrinho');
});
