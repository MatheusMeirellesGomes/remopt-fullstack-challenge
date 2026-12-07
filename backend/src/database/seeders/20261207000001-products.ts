import type { MigrationFn } from '../migrator';

/**
 * Produtos iniciais. Preços em centavos.
 * - Estoques variados, incluindo um produto esgotado (stock: 0).
 * - "Bala de hortelã" (R$ 0,10) e "Chiclete de menta" (R$ 0,20) existem para
 *   demonstrar que 0,10 + 0,20 resulta exatamente em 0,30.
 */
const products = [
  { name: 'Café torrado 500g', category: 'Mercearia', price_cents: 1890, stock: 25, description: 'Café especial torrado e moído, notas de chocolate.' },
  { name: 'Arroz integral 1kg', category: 'Mercearia', price_cents: 899, stock: 40, description: 'Arroz integral tipo 1, grãos selecionados.' },
  { name: 'Azeite extravirgem 500ml', category: 'Mercearia', price_cents: 3490, stock: 8, description: 'Azeite português de acidez máxima 0,5%.' },
  { name: 'Pão de fermentação natural', category: 'Padaria', price_cents: 1650, stock: 5, description: 'Feito com levain e longa fermentação.' },
  { name: 'Banana prata (dúzia)', category: 'Hortifruti', price_cents: 790, stock: 30, description: 'Bananas maduras na medida certa.' },
  { name: 'Tomate italiano 1kg', category: 'Hortifruti', price_cents: 1099, stock: 12, description: 'Ideal para molhos caseiros.' },
  { name: 'Queijo minas frescal 500g', category: 'Laticínios', price_cents: 2450, stock: 3, description: 'Queijo fresco de Minas Gerais.' },
  { name: 'Leite integral 1L', category: 'Laticínios', price_cents: 589, stock: 60, description: 'Leite UHT integral.' },
  { name: 'Suco de laranja 1L', category: 'Bebidas', price_cents: 1290, stock: 0, description: 'Suco 100% natural, sem adição de açúcar.' },
  { name: 'Água com gás 500ml', category: 'Bebidas', price_cents: 350, stock: 100, description: 'Água mineral gaseificada.' },
  { name: 'Chocolate 70% cacau 100g', category: 'Doces', price_cents: 1475, stock: 15, description: 'Chocolate amargo de origem brasileira.' },
  { name: 'Bala de hortelã', category: 'Doces', price_cents: 10, stock: 500, description: 'Unidade. Refrescante e barata.' },
  { name: 'Chiclete de menta', category: 'Doces', price_cents: 20, stock: 300, description: 'Unidade. Sabor menta.' },
  { name: 'Detergente neutro 500ml', category: 'Limpeza', price_cents: 299, stock: 1, description: 'Última unidade em estoque!' },
];

export const up: MigrationFn = async ({ context: queryInterface }) => {
  const now = new Date();
  await queryInterface.bulkInsert(
    'products',
    products.map((product) => ({ ...product, created_at: now, updated_at: now })),
  );
};

export const down: MigrationFn = async ({ context: queryInterface }) => {
  await queryInterface.bulkDelete('products', { name: products.map((p) => p.name) });
};
