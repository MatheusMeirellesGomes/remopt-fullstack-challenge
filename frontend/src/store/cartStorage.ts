import type { CartItem } from '@/types';

/**
 * Persistência do carrinho no localStorage do navegador.
 * Validamos o que foi lido: o usuário (ou uma versão antiga do site)
 * pode ter deixado algo inválido salvo.
 */
const STORAGE_KEY = 'quitanda:cart:v1';

function isCartItem(value: unknown): value is CartItem {
  const item = value as CartItem;
  return (
    typeof item === 'object' &&
    item !== null &&
    Number.isInteger(item.productId) &&
    typeof item.name === 'string' &&
    Number.isInteger(item.priceCents) &&
    Number.isInteger(item.stock) &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
}

export function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // localStorage cheio ou bloqueado: o carrinho continua funcionando em memória
  }
}
