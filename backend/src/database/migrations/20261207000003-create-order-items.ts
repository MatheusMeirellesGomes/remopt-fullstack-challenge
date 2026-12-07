import { DataTypes } from 'sequelize';
import type { MigrationFn } from '../migrator';

export const up: MigrationFn = async ({ context: queryInterface }) => {
  await queryInterface.createTable('order_items', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'orders', key: 'id' },
      // Se uma compra for apagada, os itens dela vão junto
      onDelete: 'CASCADE',
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'products', key: 'id' },
      // Não deixa apagar um produto que já aparece no histórico
      onDelete: 'RESTRICT',
    },
    product_name: { type: DataTypes.STRING(120), allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    unit_price_cents: { type: DataTypes.INTEGER, allowNull: false },
    subtotal_cents: { type: DataTypes.INTEGER, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.sequelize.query(`
    ALTER TABLE order_items
      ADD CONSTRAINT order_items_quantity_positive CHECK (quantity > 0),
      ADD CONSTRAINT order_items_unit_price_non_negative CHECK (unit_price_cents >= 0),
      ADD CONSTRAINT order_items_subtotal_non_negative CHECK (subtotal_cents >= 0);
  `);

  await queryInterface.addIndex('order_items', ['order_id']);
  await queryInterface.addIndex('order_items', ['product_id']);
};

export const down: MigrationFn = async ({ context: queryInterface }) => {
  await queryInterface.dropTable('order_items');
};
