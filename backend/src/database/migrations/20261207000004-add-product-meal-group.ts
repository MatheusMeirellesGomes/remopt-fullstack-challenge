import { DataTypes } from 'sequelize';
import type { MigrationFn } from '../migrator';

export const up: MigrationFn = async ({ context }) => {
  await context.addColumn('products', 'meal_group', {
    type: DataTypes.STRING(16),
    allowNull: true,
  });
};

export const down: MigrationFn = async ({ context }) => {
  await context.removeColumn('products', 'meal_group');
};
