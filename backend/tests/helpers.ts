import request from 'supertest';
import { createApp } from '../src/app';
import { sequelize } from '../src/config/database';
import { Order, OrderItem, Product } from '../src/models';

export const app = createApp();
export const api = () => request(app);

/** Apaga todos os dados e reinicia os ids: cada teste começa do zero. */
export async function resetDatabase() {
  await sequelize.query('TRUNCATE order_items, orders, products RESTART IDENTITY CASCADE');
}

let counter = 0;
export async function createProduct(data: Partial<{ name: string; priceCents: number; stock: number; category: string }> = {}) {
  counter += 1;
  return Product.create({
    name: data.name ?? `Produto de teste ${counter}`,
    priceCents: data.priceCents ?? 1000,
    stock: data.stock ?? 10,
    category: data.category ?? 'Mercearia',
    description: null,
  });
}

export async function stockOf(productId: number) {
  const product = await Product.findByPk(productId);
  return product!.stock;
}

export async function countOrders() {
  return { orders: await Order.count(), items: await OrderItem.count() };
}
