/**
 * Dinheiro é tratado SEMPRE em centavos inteiros.
 *
 * Por quê? Em JavaScript, 0.1 + 0.2 === 0.30000000000000004 (ponto flutuante).
 * Com inteiros não existe esse problema: 10 + 20 === 30 centavos.
 * A conversão para "R$ 0,30" só acontece na hora de exibir.
 */

/** Maior valor que cabe em uma coluna INTEGER do PostgreSQL. */
export const MAX_DB_INTEGER = 2_147_483_647;

export function multiplyCents(unitPriceCents: number, quantity: number): number {
  return unitPriceCents * quantity;
}

export function sumCents(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

export function formatBRL(cents: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
}
