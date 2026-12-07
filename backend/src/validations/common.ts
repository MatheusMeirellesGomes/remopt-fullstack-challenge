import { z } from 'zod';

/** Id numérico vindo da URL, ex.: /api/products/3 */
export const idParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'O id precisa ser um número.' })
    .int('O id precisa ser um número inteiro.')
    .positive('O id precisa ser maior que zero.'),
});
