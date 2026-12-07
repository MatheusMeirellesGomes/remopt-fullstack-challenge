import path from 'node:path';
import type { QueryInterface } from 'sequelize';
import { SequelizeStorage, Umzug } from 'umzug';
import { sequelize } from '../config/database';

/**
 * Umzug é a biblioteca que o próprio sequelize-cli usa por baixo dos panos.
 * Usamos ela direto para rodar migrations e seeders escritos em TypeScript.
 *
 * Cada arquivo executado fica registrado em uma tabela de controle
 * (SequelizeMeta / SequelizeData). Assim, ao reiniciar o container,
 * nada é executado duas vezes e o estoque não é "resetado".
 */
export type MigrationFn = (params: { context: QueryInterface }) => Promise<void>;

// Em desenvolvimento (tsx) os arquivos são .ts; depois do build, .js
const extension = __filename.endsWith('.ts') ? 'ts' : 'js';

export const migrator = new Umzug({
  migrations: { glob: path.join(__dirname, `migrations/*.${extension}`).replace(/\\/g, '/') },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize, tableName: 'SequelizeMeta' }),
  logger: undefined,
});

export const seeder = new Umzug({
  migrations: { glob: path.join(__dirname, `seeders/*.${extension}`).replace(/\\/g, '/') },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize, tableName: 'SequelizeData' }),
  logger: undefined,
});

/** Cria/atualiza as tabelas e insere os produtos de exemplo (uma única vez). */
export async function setupDatabase(options: { seed?: boolean } = {}): Promise<void> {
  const migrations = await migrator.up();
  if (migrations.length > 0) {
    console.log(`[db] migrations executadas: ${migrations.map((m) => m.name).join(', ')}`);
  }

  if (options.seed ?? true) {
    const seeds = await seeder.up();
    if (seeds.length > 0) {
      console.log(`[db] seeders executados: ${seeds.map((s) => s.name).join(', ')}`);
    }
  }
}
