import { DataTypes } from 'sequelize';
import type { MigrationFn } from '../migrator';

export const up: MigrationFn = async ({ context: queryInterface }) => {
  await queryInterface.createTable('products', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    description: { type: DataTypes.STRING(500), allowNull: true },
    category: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'Mercearia' },
    price_cents: { type: DataTypes.INTEGER, allowNull: false },
    stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  // Regras garantidas pelo próprio banco: mesmo que o código tenha um bug,
  // o PostgreSQL recusa preço ou estoque negativos.
  await queryInterface.sequelize.query(`
    ALTER TABLE products
      ADD CONSTRAINT products_stock_non_negative CHECK (stock >= 0),
      ADD CONSTRAINT products_price_non_negative CHECK (price_cents >= 0);
  `);
};

export const down: MigrationFn = async ({ context: queryInterface }) => {
  await queryInterface.dropTable('products');
};
