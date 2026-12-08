import { Op } from 'sequelize';
import type { MigrationFn } from '../migrator';

const products = [
  { name: 'Filé de peito de frango 500g', category: 'Carnes', meal_group: 'protein', price_cents: 1690, stock: 18, description: 'Filés sem osso, ideais para grelhar.' },
  { name: 'Bife de alcatra 500g', category: 'Carnes', meal_group: 'protein', price_cents: 2990, stock: 9, description: 'Bifes bovinos para a frigideira ou churrasqueira.' },
  { name: 'Bisteca suína 500g', category: 'Carnes', meal_group: 'protein', price_cents: 1490, stock: 11, description: 'Bistecas cortadas, prontas para temperar.' },
  { name: 'Carne moída de patinho 500g', category: 'Carnes', meal_group: 'protein', price_cents: 2290, stock: 14, description: 'Patinho moído para molhos, refogados e hambúrgueres.' },
  { name: 'Batata frita congelada 400g', category: 'Congelados', meal_group: 'side', price_cents: 990, stock: 20, description: 'Batatas palito pré-fritas para forno ou air fryer.' },
  { name: 'Feijão preto 500g', category: 'Mercearia', meal_group: 'legume', price_cents: 649, stock: 23, description: 'Grãos selecionados para o almoço.' },
  { name: 'Espaguete 500g', category: 'Mercearia', meal_group: null, price_cents: 599, stock: 24, description: 'Massa seca de sêmola.' },
  { name: 'Molho de tomate 300g', category: 'Mercearia', meal_group: null, price_cents: 499, stock: 18, description: 'Molho para massas e refogados.' },
  { name: 'Pão francês (4 unidades)', category: 'Padaria', meal_group: 'bread', price_cents: 490, stock: 16, description: 'Pães frescos de casca crocante.' },
  { name: 'Ovos caipiras (6 unidades)', category: 'Ovos', meal_group: null, price_cents: 1090, stock: 15, description: 'Meia dúzia de ovos caipiras.' },
  { name: 'Maçã gala 500g', category: 'Hortifruti', meal_group: 'fruit', price_cents: 690, stock: 16, description: 'Maçãs doces e crocantes.' },
  { name: 'Alface crespa (unidade)', category: 'Hortifruti', meal_group: 'vegetable', price_cents: 449, stock: 16, description: 'Folhas frescas para saladas.' },
  { name: 'Cenoura 500g', category: 'Hortifruti', meal_group: 'vegetable', price_cents: 449, stock: 19, description: 'Cenouras para assar, cozinhar ou ralar.' },
  { name: 'Iogurte natural 170g', category: 'Laticínios', meal_group: 'dairy', price_cents: 449, stock: 17, description: 'Iogurte integral sem açúcar adicionado.' },
  { name: 'Uva verde 500g', category: 'Hortifruti', meal_group: 'fruit', price_cents: 1290, stock: 8, description: 'Uvas verdes sem semente.' },
];

const originalGroups = {
  bread: ['Pão de fermentação natural'],
  dairy: ['Leite integral 1L', 'Queijo minas frescal 500g'],
  fruit: ['Banana prata (dúzia)'],
  staple: ['Arroz integral 1kg'],
  vegetable: ['Tomate italiano 1kg'],
};

export const up: MigrationFn = async ({ context }) => {
  await context.sequelize.transaction(async (transaction) => {
    for (const [mealGroup, names] of Object.entries(originalGroups)) {
      await context.bulkUpdate('products', { meal_group: mealGroup }, {
        name: { [Op.in]: names },
        meal_group: null,
      }, { transaction });
    }

    const now = new Date();
    const insertOptions = { ignoreDuplicates: true, transaction };
    await context.bulkInsert(
      'products',
      products.map((product) => ({ ...product, created_at: now, updated_at: now })),
      insertOptions,
    );
  });
};

export const down: MigrationFn = async ({ context }) => {
  await context.bulkDelete('products', {
    [Op.or]: products.map(({ name, category, description }) => ({ name, category, description })),
  });
};
