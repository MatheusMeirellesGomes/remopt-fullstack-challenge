/**
 * Lê as variáveis de ambiente em um único lugar.
 * No Docker elas vêm do docker-compose.yml; localmente usamos valores padrão.
 */
function toNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: toNumber(process.env.PORT, 3001),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: toNumber(process.env.DB_PORT, 5432),
    name: process.env.DB_NAME ?? 'mercado',
    user: process.env.DB_USER ?? 'postgres',
    password: process.env.DB_PASSWORD ?? 'postgres',
    // Liga o log das queries SQL (útil para estudar o que o Sequelize gera)
    logging: process.env.DB_LOGGING === 'true',
  },
};
