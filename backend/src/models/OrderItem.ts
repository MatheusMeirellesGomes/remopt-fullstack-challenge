import {
  CreationOptional,
  DataTypes,
  ForeignKey,
  InferAttributes,
  InferCreationAttributes,
  Model,
  NonAttribute,
} from 'sequelize';
import { sequelize } from '../config/database';
import type { Order } from './Order';
import type { Product } from './Product';

/**
 * Um item de uma compra. Guardamos o preço unitário do MOMENTO da compra
 * (unitPriceCents): se o preço do produto mudar depois, o histórico não muda.
 */
export class OrderItem extends Model<
  InferAttributes<OrderItem>,
  InferCreationAttributes<OrderItem>
> {
  declare id: CreationOptional<number>;
  declare orderId: ForeignKey<Order['id']>;
  declare productId: ForeignKey<Product['id']>;
  declare productName: string;
  declare quantity: number;
  declare unitPriceCents: number;
  declare subtotalCents: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare product?: NonAttribute<Product>;
}

OrderItem.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    // Nome do produto copiado no momento da compra (o histórico continua
    // legível mesmo se o produto for renomeado no painel admin)
    productName: { type: DataTypes.STRING(120), allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    unitPriceCents: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
    subtotalCents: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'order_items', modelName: 'OrderItem' },
);
