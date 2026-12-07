import { DataTypes } from 'sequelize';
import type { MigrationFn } from '../migrator';

export const up: MigrationFn = async ({ context: queryInterface }) => {
  await queryInterface.createTable('orders', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    total_cents: { type: DataTypes.INTEGER, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.sequelize.query(`
    ALTER TABLE orders
      ADD CONSTRAINT orders_total_non_negative CHECK (total_cents >= 0);
  `);
};

export const down: MigrationFn = async ({ context: queryInterface }) => {
  await queryInterface.dropTable('orders');
};
