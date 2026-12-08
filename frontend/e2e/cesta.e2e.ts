import { expect, test } from '@playwright/test';
import type { Order, ProductListResponse } from '../src/types';

const api = process.env.E2E_API_URL ?? 'http://localhost:3001/api';

test('revisa preço atualizado, finaliza a cesta e confere o estoque e o histórico', async ({ page, request }) => {
  const catalogResponse = await request.get(`${api}/products?search=Batata+frita`);
  expect(catalogResponse.ok()).toBe(true);
  const { data: [fries] }: ProductListResponse = await catalogResponse.json();
  expect(fries.stock).toBeGreaterThan(0);

  const initialOrders: Order[] = await (await request.get(`${api}/orders`)).json();
  await page.goto('/');
  await page.getByRole('link', { name: 'Monte sua cesta' }).click();
  await page.getByRole('button', { name: 'Jantar', exact: true }).click();
  await page.getByRole('button', { name: 'Sugerir cesta' }).click();
  const result = page.getByRole('region', { name: 'Sua cesta de jantar' });
  await expect(result.getByText(fries.name)).toBeVisible();
  await expect(result.getByText('R$ 29,29')).toBeVisible();
  await result.getByRole('button', { name: 'Adicionar cesta ao carrinho' }).click();
  await expect(page).toHaveURL(/\/carrinho$/);

  const productUrl = `${api}/products/${fries.id}`;
  const update = await request.put(productUrl, { data: { priceCents: fries.priceCents + 100 } });
  expect(update.ok()).toBe(true);

  try {
    await page.getByRole('button', { name: 'Finalizar compra' }).click();
    await expect(page.getByText('Revise o novo total')).toBeVisible();
    await expect(page.getByTestId('cart-total')).toContainText('30,29');
    expect(await (await request.get(`${api}/orders`)).json()).toHaveLength(initialOrders.length);
    expect((await (await request.get(productUrl)).json()).stock).toBe(fries.stock);

    await page.getByRole('button', { name: 'Finalizar compra' }).click();
    await expect(page.getByRole('dialog', { name: 'Compra confirmada!' })).toBeVisible();
    const [order]: Order[] = await (await request.get(`${api}/orders`)).json();
    expect(order.totalCents).toBe(3029);
    expect(order.items).toHaveLength(3);
    expect((await (await request.get(productUrl)).json()).stock).toBe(fries.stock - 1);

    await page.goto('/pedidos');
    await expect(page.getByText(`Pedido nº ${order.id}`, { exact: true })).toBeVisible();
    await expect(page.getByRole('table', { name: `Itens do pedido ${order.id}` }).getByText(fries.name)).toBeVisible();
  } finally {
    await request.put(productUrl, { data: { priceCents: fries.priceCents } });
  }
});
