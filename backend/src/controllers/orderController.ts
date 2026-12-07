import type { Request, Response } from 'express';
import * as orderService from '../services/orderService';
import { idParamSchema } from '../validations/common';
import { createOrderSchema } from '../validations/orderSchemas';

/** POST /api/orders: finaliza a compra */
export async function create(req: Request, res: Response) {
  const input = createOrderSchema.parse(req.body);
  const order = await orderService.createOrder(input);
  res.status(201).json(order);
}

/** GET /api/orders: histórico de compras (mais recentes primeiro) */
export async function list(_req: Request, res: Response) {
  res.json(await orderService.listOrders());
}

/** GET /api/orders/:id */
export async function show(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json(await orderService.getOrderById(id));
}
