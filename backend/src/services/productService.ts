import { Op } from 'sequelize';
import { Product } from '../models';
import { AppError } from '../utils/AppError';
import type {
  CreateProductInput,
  ListProductsQuery,
  UpdateProductInput,
} from '../validations/productSchemas';

/** Escapa % e _ para que a busca trate esses caracteres como texto comum. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/** Lista produtos com busca por nome (sem diferenciar maiúsculas) e paginação. */
export async function listProducts({ search, category, page, limit }: ListProductsQuery) {
  const where = {
    ...(search ? { name: { [Op.iLike]: `%${escapeLike(search)}%` } } : {}),
    ...(category ? { category } : {}),
  };

  const { rows, count } = await Product.findAndCountAll({
    where,
    order: [['name', 'ASC']],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    data: rows,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.max(1, Math.ceil(count / limit)),
    },
  };
}

export async function listProductCategories() {
  const products = await Product.findAll({
    attributes: ['category'],
    group: ['category'],
    order: [['category', 'ASC']],
  });
  return products.map((product) => product.category);
}

export async function listMealProducts() {
  return Product.findAll({
    where: { mealGroup: { [Op.ne]: null } },
    order: [['priceCents', 'ASC'], ['id', 'ASC']],
  });
}

export async function getProductById(id: number) {
  const product = await Product.findByPk(id);
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', `Produto com id ${id} não encontrado.`);
  }
  return product;
}

export async function createProduct(input: CreateProductInput) {
  return Product.create(input);
}

export async function updateProduct(id: number, input: UpdateProductInput) {
  const product = await getProductById(id);
  return product.update(input);
}
