import { z } from 'zod';

export const MAX_ITEMS_PER_ORDER = 100;
export const MAX_QUANTITY_PER_ITEM = 10_000;

/**
 * Corpo de POST /api/orders.
 * O total opcional da tela serve apenas para detectar alterações de preço.
 * A cobrança é calculada com os valores do banco.
 */
export const createOrderSchema = z.object(
  {
    expectedTotalCents: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional(),
    items: z
      .array(
        z.object({
          productId: z
            .number({ required_error: 'productId é obrigatório.', invalid_type_error: 'productId precisa ser um número.' })
            .int('productId precisa ser um número inteiro.')
            .positive('productId precisa ser maior que zero.'),
          quantity: z
            .number({ required_error: 'quantity é obrigatória.', invalid_type_error: 'quantity precisa ser um número.' })
            .int('A quantidade precisa ser um número inteiro.')
            .positive('A quantidade precisa ser maior que zero.')
            .max(MAX_QUANTITY_PER_ITEM, `A quantidade máxima por item é ${MAX_QUANTITY_PER_ITEM}.`),
        }),
        { required_error: 'Envie a lista de itens (items).', invalid_type_error: 'items precisa ser uma lista.' },
      )
      .min(1, 'O carrinho está vazio. Adicione pelo menos um produto.')
      .max(MAX_ITEMS_PER_ORDER, `Uma compra pode ter no máximo ${MAX_ITEMS_PER_ORDER} itens.`),
  },
  { required_error: 'O corpo da requisição é obrigatório.', invalid_type_error: 'O corpo da requisição precisa ser um objeto.' },
);

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
