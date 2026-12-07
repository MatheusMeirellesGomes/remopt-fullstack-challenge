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
]);

export function getProductImage(name: string) {
  const slug = productImages.get(name);
  return slug ? `/produtos/${slug}.webp` : null;
}
