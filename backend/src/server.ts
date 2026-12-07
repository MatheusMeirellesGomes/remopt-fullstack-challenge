import { createApp } from './app';
import { sequelize } from './config/database';
import { env } from './config/env';
import { setupDatabase } from './database/migrator';

/** Tenta conectar algumas vezes: no Docker o banco pode demorar a aceitar conexões. */
async function waitForDatabase(attempts = 10, delayMs = 2000) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await sequelize.authenticate();
      return;
    } catch (error) {
      if (attempt === attempts) throw error;
      console.log(`[db] aguardando o banco (${attempt}/${attempts})...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function bootstrap() {
  await waitForDatabase();
  // Cria as tabelas (migrations) e os produtos de exemplo (seeders) na subida
  await setupDatabase({ seed: true });

  createApp().listen(env.port, () => {
    console.log(`[api] rodando em http://localhost:${env.port}/api`);
  });
}

bootstrap().catch((error) => {
  console.error('[api] falha ao iniciar', error);
  process.exit(1);
});
