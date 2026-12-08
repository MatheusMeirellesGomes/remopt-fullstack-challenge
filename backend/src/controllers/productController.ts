import type { Request, Response } from 'express';
import * as productService from '../services/productService';
import { idParamSchema } from '../validations/common';
import {
  createProductSchema,
  listProductsQuerySchema,
  updateProductSchema,
} from '../validations/productSchemas';

/**
 * Controllers: recebem a requisição, validam a entrada e chamam o service.
 * Não têm regra de negócio. Erros (ZodError/AppError) vão para o errorHandler.
 */
export async function list(req: Request, res: Response) {
  const query = listProductsQuerySchema.parse(req.query);
  res.json(await productService.listProducts(query));
}

export async function listCategories(_req: Request, res: Response) {
  res.json(await productService.listProductCategories());
}

export async function listMealProducts(_req: Request, res: Response) {
  res.json(await productService.listMealProducts());
}

export async function show(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json(await productService.getProductById(id));
}

export async function create(req: Request, res: Response) {
  const input = createProductSchema.parse(req.body);
  const product = await productService.createProduct(input);
  res.status(201).json(product);
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const input = updateProductSchema.parse(req.body);
  res.json(await productService.updateProduct(id, input));
}
