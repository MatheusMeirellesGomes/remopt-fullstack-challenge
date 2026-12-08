/**
 * Visual de cada categoria: um emoji e um gradiente suave.
 * Assim os cards têm "imagem" sem depender de fotos externas.
 */
interface CategoryStyle {
  emoji: string;
  gradient: string;
}

const styles: Record<string, CategoryStyle> = {
  Mercearia: { emoji: '🫙', gradient: 'linear-gradient(135deg, #F6E7CB 0%, #EBD3A8 100%)' },
  Padaria: { emoji: '🥖', gradient: 'linear-gradient(135deg, #F8E3C4 0%, #E9C48F 100%)' },
  Hortifruti: { emoji: '🥬', gradient: 'linear-gradient(135deg, #DDEFD9 0%, #B9DDB0 100%)' },
  Laticínios: { emoji: '🧀', gradient: 'linear-gradient(135deg, #FFF4CC 0%, #F6E09A 100%)' },
  Bebidas: { emoji: '🧃', gradient: 'linear-gradient(135deg, #FFE2CC 0%, #F8C29A 100%)' },
  Doces: { emoji: '🍫', gradient: 'linear-gradient(135deg, #F3DCE0 0%, #E5B9C1 100%)' },
  Carnes: { emoji: '🥩', gradient: 'linear-gradient(135deg, #F7E4DB 0%, #ECBEB0 100%)' },
  Congelados: { emoji: '🍟', gradient: 'linear-gradient(135deg, #FFF1CC 0%, #ECD29B 100%)' },
  Ovos: { emoji: '🥚', gradient: 'linear-gradient(135deg, #F8EAD8 0%, #EBCBA5 100%)' },
  Limpeza: { emoji: '🧼', gradient: 'linear-gradient(135deg, #DDEBF5 0%, #B8D3E8 100%)' },
};

const fallback: CategoryStyle = {
  emoji: '🛒',
  gradient: 'linear-gradient(135deg, #ECE6DA 0%, #D9CFBD 100%)',
};

export function getCategoryStyle(category: string): CategoryStyle {
  return styles[category] ?? fallback;
}

export const CATEGORIES = Object.keys(styles);

/** Rótulo e cor do indicador de estoque */
export function getStockStatus(stock: number) {
  if (stock === 0) return { label: 'Esgotado', color: 'error' as const };
  if (stock === 1) return { label: 'Última unidade', color: 'warning' as const };
  if (stock <= 5) return { label: `Últimas ${stock} unidades`, color: 'warning' as const };
  return { label: `${stock} em estoque`, color: 'success' as const };
}
