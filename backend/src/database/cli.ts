/**
 * Comandos manuais do banco:
 *   npm run db:migrate  -> só migrations
 *   npm run db:seed     -> migrations + seeders
 * (Normalmente não é preciso: o servidor faz isso sozinho ao subir.)
 */
import { sequelize } from '../config/database';
import { setupDatabase } from './migrator';
import '../models';

async function main() {
  const command = process.argv[2];
  await setupDatabase({ seed: command === 'seed' });
  await sequelize.close();
  console.log('[db] pronto');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
