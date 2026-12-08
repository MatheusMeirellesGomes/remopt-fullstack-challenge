import { suggestMealBasket, type MealGroup } from '@/utils/mealBasket';
import { buildProduct } from './test-utils';

const product = (id: number, mealGroup: MealGroup, priceCents: number, stock = 10) =>
  buildProduct({ id, mealGroup, priceCents, stock });

describe('sugestão de cesta', () => {
  it('escolhe grupos de jantar, incluindo o acompanhamento, sem arredondamento nem estouro do orçamento', () => {
    const products = [
      product(1, 'protein', 1690), product(2, 'protein', 1490),
      product(3, 'side', 990), product(4, 'vegetable', 449), product(5, 'bread', 100),
    ];

    const basket = suggestMealBasket('dinner', 2929, products, []);
    expect(basket.items.map(({ product }) => product.id)).toEqual([2, 3, 4]);
    expect(basket.missing).toEqual([]);
    expect(basket.totalCents).toBe(2929);
    expect(basket.remainingCents).toBe(0);
  });

  it('maximiza os grupos dentro do orçamento e distingue orçamento de falta de estoque', () => {
    const products = [product(1, 'bread', 490, 1), product(2, 'dairy', 449), product(3, 'fruit', 690)];
    const cart = [{ productId: 1, name: 'Pão', category: 'Padaria', priceCents: 490, quantity: 1, stock: 1 }];

    const basket = suggestMealBasket('breakfast', 500, products, cart);
    expect(basket.items.map(({ group }) => group)).toEqual(['dairy']);
    expect(basket.missing).toEqual([
      { group: 'bread', reason: 'stock' },
      { group: 'fruit', reason: 'budget' },
    ]);
    expect(basket.remainingCents).toBe(51);
  });
});
