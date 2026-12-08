import { z } from 'zod';
import { MEAL_GROUPS } from '../models/mealGroups';

export const MAX_PRICE_CENTS = 10_000_000; // R$ 100.000,00
export const MAX_STOCK = 100_000;

/** Query string de GET /api/products?search=cafe&page=1&limit=12 */
export const listProductsQuerySchema = z.object({
  search: z.string().trim().max(100, 'A busca pode ter no máximo 100 caracteres.').optional(),
  category: z.string().trim().min(2).max(50).optional(),
  page: z.coerce
    .number({ invalid_type_error: 'page precisa ser um número.' })
    .int('page precisa ser inteiro.')
    .min(1, 'page precisa ser no mínimo 1.')
    .default(1),
  limit: z.coerce
    .number({ invalid_type_error: 'limit precisa ser um número.' })
    .int('limit precisa ser inteiro.')
    .min(1, 'limit precisa ser no mínimo 1.')
    .max(50, 'limit pode ser no máximo 50.')
    .default(12),
});

/** Corpo de POST /api/products (cadastro pelo painel admin) */
export const createProductSchema = z.object({
  name: z
    .string({ required_error: 'O nome é obrigatório.', invalid_type_error: 'O nome precisa ser um texto.' })
    .trim()
    .min(2, 'O nome precisa ter pelo menos 2 caracteres.')
    .max(120, 'O nome pode ter no máximo 120 caracteres.'),
  description: z
    .string()
    .trim()
    .max(500, 'A descrição pode ter no máximo 500 caracteres.')
    .nullish()
    .transform((value) => (value ? value : null)),
  category: z
    .string()
    .trim()
    .min(2, 'A categoria precisa ter pelo menos 2 caracteres.')
    .max(50, 'A categoria pode ter no máximo 50 caracteres.')
    .default('Mercearia'),
  mealGroup: z.enum(MEAL_GROUPS).nullish(),
  priceCents: z
    .number({ required_error: 'O preço é obrigatório.', invalid_type_error: 'O preço precisa ser um número.' })
    .int('O preço deve ser enviado em centavos (número inteiro).')
    .min(0, 'O preço não pode ser negativo.')
    .max(MAX_PRICE_CENTS, 'O preço máximo é R$ 100.000,00.'),
  stock: z
    .number({ required_error: 'O estoque é obrigatório.', invalid_type_error: 'O estoque precisa ser um número.' })
    .int('O estoque precisa ser um número inteiro.')
    .min(0, 'O estoque não pode ser negativo.')
    .max(MAX_STOCK, `O estoque máximo é ${MAX_STOCK}.`),
});

/** Corpo de PUT /api/products/:id: os mesmos campos, todos opcionais */
export const updateProductSchema = createProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Envie pelo menos um campo para atualizar.');

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
