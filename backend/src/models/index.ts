import { Order } from './Order';
import { OrderItem } from './OrderItem';
import { Product } from './Product';

/**
 * Relacionamentos:
 *  - Uma compra (Order) tem vários itens (OrderItem)
 *  - Cada item pertence a um produto (Product)
 */
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

Product.hasMany(OrderItem, { foreignKey: 'productId', as: 'orderItems' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

export { Order, OrderItem, Product };
