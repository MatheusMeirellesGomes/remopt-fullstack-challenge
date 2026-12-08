/** Fotos ilustrativas dos produtos iniciais. Novos produtos usam o visual da categoria. */
const productImages = new Map([
  ['Arroz integral 1kg', 'arroz-integral'],
  ['Azeite extravirgem 500ml', 'azeite'],
  ['Bala de hortelã', 'bala-menta'],
  ['Banana prata (dúzia)', 'banana'],
  ['Café torrado 500g', 'cafe'],
  ['Chiclete de menta', 'chiclete'],
  ['Chocolate 70% cacau 100g', 'chocolate'],
  ['Detergente neutro 500ml', 'detergente'],
  ['Leite integral 1L', 'leite'],
  ['Pão de fermentação natural', 'pao'],
  ['Queijo minas frescal 500g', 'queijo'],
  ['Suco de laranja 1L', 'suco'],
  ['Tomate italiano 1kg', 'tomate'],
  ['Água com gás 500ml', 'agua-com-gas'],
  ['Filé de peito de frango 500g', 'file-frango'],
  ['Bife de alcatra 500g', 'alcatra'],
  ['Bisteca suína 500g', 'bisteca'],
  ['Carne moída de patinho 500g', 'patinho-moido'],
  ['Batata frita congelada 400g', 'batata-frita'],
  ['Feijão preto 500g', 'feijao-preto'],
  ['Espaguete 500g', 'espaguete'],
  ['Molho de tomate 300g', 'molho-tomate'],
  ['Pão francês (4 unidades)', 'pao-frances'],
  ['Ovos caipiras (6 unidades)', 'ovos'],
  ['Maçã gala 500g', 'maca'],
  ['Alface crespa (unidade)', 'alface'],
  ['Cenoura 500g', 'cenoura'],
  ['Iogurte natural 170g', 'iogurte'],
  ['Uva verde 500g', 'uva'],
]);

export function getProductImage(name: string) {
  const slug = productImages.get(name);
  return slug ? `/produtos/${slug}.webp` : null;
}
