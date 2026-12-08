import type { CartItem, Product } from '@/types';

export const mealGroupLabels = {
  bread: 'Pães',
  dairy: 'Laticínios',
  fruit: 'Frutas',
  protein: 'Carnes',
  staple: 'Base da refeição',
  vegetable: 'Verduras e legumes',
  legume: 'Feijão e outras leguminosas',
  side: 'Acompanhamento',
};

export type MealGroup = keyof typeof mealGroupLabels;

export const meals = {
  breakfast: { label: 'Café da manhã', budgetCents: 2500, groups: ['bread', 'dairy', 'fruit'] },
  lunch: { label: 'Almoço', budgetCents: 4500, groups: ['protein', 'staple', 'legume', 'vegetable'] },
  dinner: { label: 'Jantar', budgetCents: 4000, groups: ['protein', 'side', 'vegetable'] },
} satisfies Record<string, { label: string; budgetCents: number; groups: MealGroup[] }>;

export type Meal = keyof typeof meals;

export function suggestMealBasket(meal: Meal, budgetCents: number, products: Product[], cart: CartItem[]) {
  const quantitiesInCart = new Map(cart.map((item) => [item.productId, item.quantity]));
  const cheapestByGroup = new Map<MealGroup, Product>();

  for (const product of products) {
    const group = product.mealGroup;
    if (!group || product.stock <= (quantitiesInCart.get(product.id) ?? 0)) continue;
    const cheapest = cheapestByGroup.get(group);
    if (!cheapest || product.priceCents < cheapest.priceCents ||
        (product.priceCents === cheapest.priceCents && product.id < cheapest.id)) {
      cheapestByGroup.set(group, product);
    }
  }

  const groups: MealGroup[] = meals[meal].groups;
  const candidates = groups.flatMap((group) => {
    const product = cheapestByGroup.get(group);
    return product ? [{ group, product }] : [];
  });
  // Uma embalagem por grupo: escolher as opções mais baratas cobre o maior número de grupos.
  candidates.sort((a, b) => a.product.priceCents - b.product.priceCents);
  const included = new Map<MealGroup, Product>();
  let remainingCents = budgetCents;
  for (const { group, product } of candidates) {
    if (product.priceCents > remainingCents) break;
    included.set(group, product);
    remainingCents -= product.priceCents;
  }

  const items = groups.flatMap((group) => {
    const product = included.get(group);
    return product ? [{ group, product }] : [];
  });
  const missing = groups.filter((group) => !included.has(group)).map((group) => ({
    group,
    reason: cheapestByGroup.has(group) ? 'budget' : 'stock',
  }));
  return { items, missing, totalCents: budgetCents - remainingCents, remainingCents };
}
