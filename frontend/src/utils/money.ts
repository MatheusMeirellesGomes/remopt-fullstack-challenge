/**
 * O frontend também trabalha em centavos inteiros.
 * Só converte para "R$ 12,90" na hora de mostrar.
 */
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}

/**
 * Converte o texto digitado no admin ("12,90", "12.90", "1.234,56") em centavos.
 * Faz a conta com texto e inteiros, sem multiplicar float por 100.
 * Retorna null se o texto não for um valor válido.
 */
export function parseBRLToCents(input: string): number | null {
  const text = input.trim().replace(/^R\$\s*/, '');
  if (!text) return null;

  // Aceita "1.234,56" (padrão brasileiro) e "1234.56"
  const normalized = text.includes(',') ? text.replace(/\./g, '').replace(',', '.') : text;
  const match = normalized.match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) return null;

  const reais = Number(match[1]);
  const centavos = Number((match[2] ?? '').padEnd(2, '0'));
  return reais * 100 + centavos;
}

/** Centavos -> texto para preencher o campo do formulário ("12,90") */
export function centsToInput(cents: number): string {
  const reais = Math.floor(cents / 100);
  const centavos = String(cents % 100).padStart(2, '0');
  return `${reais},${centavos}`;
}
