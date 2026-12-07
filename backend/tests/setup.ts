import { sequelize } from '../src/config/database';
import { migrator } from '../src/database/migrator';
import '../src/models';

// Garante que as tabelas existem no banco de testes (sem os produtos do seed)
beforeAll(async () => {
  await migrator.up();
});

afterAll(async () => {
  await sequelize.close();
});
