import { Sequelize } from 'sequelize';
import { env } from './env';

/**
 * Instância única do Sequelize (o "pool" de conexões com o PostgreSQL).
 * Todos os models e todas as transações usam esta mesma instância.
 */
export const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: 'postgres',
  logging: env.db.logging ? console.log : false,
  define: {
    // Colunas em snake_case no banco (created_at) e camelCase no código (createdAt)
    underscored: true,
  },
  pool: {
    max: 10,
    min: 0,
    idle: 10_000,
  },
});
