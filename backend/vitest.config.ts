import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
    // Os testes usam um banco real (mercado_test) e limpam as tabelas entre
    // um teste e outro, então os arquivos rodam um de cada vez.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
    env: {
      NODE_ENV: 'test',
      DB_NAME: process.env.DB_NAME ?? 'mercado_test',
    },
  },
});
