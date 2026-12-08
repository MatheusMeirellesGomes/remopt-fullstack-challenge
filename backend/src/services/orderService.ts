import { sequelize } from '../config/database';
import { Order, OrderItem, Product } from '../models';
import { AppError } from '../utils/AppError';
import { formatBRL, MAX_DB_INTEGER, multiplyCents, sumCents } from '../utils/money';
import type { CreateOrderInput } from '../validations/orderSchemas';

/**
 * Junta itens repetidos do mesmo produto.
 * Ex.: [{productId: 1, quantity: 2}, {productId: 1, quantity: 3}] -> Map {1 => 5}
 */
function groupQuantities(items: CreateOrderInput['items']): Map<number, number> {
  const quantities = new Map<number, number>();
  for (const item of items) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }
  return quantities;
}

/**
 * FINALIZAR COMPRA (tudo ou nada).
 *
 * Tudo acontece dentro de UMA transação do banco:
 *  1. Trava as linhas dos produtos com SELECT ... FOR UPDATE.
 *     Se outra compra chegar ao mesmo tempo para o mesmo produto, ela ESPERA
 *     esta transação terminar e só então lê o estoque já atualizado.
 *  2. Confere se todos os produtos existem e se há estoque para todos.
 *  3. Calcula preços com os valores do BANCO (nunca do frontend), em centavos.
 *  4. Grava a compra e os itens (com o preço unitário do momento).
 *  5. Diminui o estoque.
 *
 * Se qualquer passo lançar erro, o Sequelize faz ROLLBACK automático:
 * nada é gravado e nenhum estoque muda.
 */
export async function createOrder(input: CreateOrderInput) {
  const quantities = groupQuantities(input.items);
  // Ordenar os ids faz todas as compras travarem as linhas na mesma ordem,
  // o que evita deadlock entre duas compras com os mesmos produtos.
  const productIds = [...quantities.keys()].sort((a, b) => a - b);

  const orderId = await sequelize.transaction(async (transaction) => {
    // 1. Busca e TRAVA os produtos (SELECT ... FOR UPDATE)
    const products = await Product.findAll({
      where: { id: productIds },
      order: [['id', 'ASC']],
      lock: transaction.LOCK.UPDATE,
      transaction,
    });

    // 2a. Todos os produtos existem?
    const missingIds = productIds.filter((id) => !products.some((product) => product.id === id));
    if (missingIds.length > 0) {
      throw new AppError(
        404,
        'PRODUCT_NOT_FOUND',
        `Produto não encontrado (id: ${missingIds.join(', ')}).`,
        { productIds: missingIds },
      );
    }

    // 2b. Há estoque suficiente para todos?
    const outOfStock = products
      .filter((product) => product.stock < quantities.get(product.id)!)
      .map((product) => ({
        productId: product.id,
        name: product.name,
        requested: quantities.get(product.id)!,
        available: product.stock,
      }));

    if (outOfStock.length > 0) {
      const names = outOfStock
        .map((item) => `"${item.name}" (pedido: ${item.requested}, disponível: ${item.available})`)
        .join(', ');
      throw new AppError(409, 'INSUFFICIENT_STOCK', `Estoque insuficiente para ${names}.`, {
        products: outOfStock,
      });
    }

    // 3. Calcula subtotais e total em centavos, com o preço do banco
    const lines = products.map((product) => {
      const quantity = quantities.get(product.id)!;
      return {
        productId: product.id,
        productName: product.name,
        quantity,
        unitPriceCents: product.priceCents,
        subtotalCents: multiplyCents(product.priceCents, quantity),
      };
    });
    const totalCents = sumCents(lines.map((line) => line.subtotalCents));

    if (totalCents > MAX_DB_INTEGER) {
      throw new AppError(
        422,
        'TOTAL_TOO_HIGH',
        `O valor total (${formatBRL(totalCents)}) excede o limite permitido por compra.`,
      );
    }

    if (input.expectedTotalCents !== undefined && input.expectedTotalCents !== totalCents) {
      throw new AppError(
        409,
        'PRICE_CHANGED',
        `Os preços foram atualizados. O novo total é ${formatBRL(totalCents)}. Revise o carrinho antes de confirmar.`,
        {
          products: products.map(({ id, priceCents, stock }) => ({ id, priceCents, stock })),
        },
      );
    }

    // 4. Registra a compra e os itens
    const order = await Order.create({ totalCents }, { transaction });
    await OrderItem.bulkCreate(
      lines.map((line) => ({ ...line, orderId: order.id })),
      { transaction },
    );

    // 5. Diminui o estoque: UPDATE products SET stock = stock - X WHERE id = ...
    for (const product of products) {
      await product.decrement('stock', { by: quantities.get(product.id)!, transaction });
    }

    return order.id;
  });
  // Chegou aqui = COMMIT feito com sucesso

  return getOrderById(orderId);
}

const orderInclude = [{ model: OrderItem, as: 'items' }];

export async function listOrders() {
  return Order.findAll({
    include: orderInclude,
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
      [{ model: OrderItem, as: 'items' }, 'id', 'ASC'],
    ],
  });
}

export async function getOrderById(id: number) {
  const order = await Order.findByPk(id, {
    include: orderInclude,
    order: [[{ model: OrderItem, as: 'items' }, 'id', 'ASC']],
  });
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Compra com id ${id} não encontrada.`);
  }
  return order;
}
