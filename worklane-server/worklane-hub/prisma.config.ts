import path from 'node:path';
import { defineConfig } from 'prisma/config';
import { env } from './src/config/env.js';

const databaseUrl = new URL(env.DATABASE_URL);
databaseUrl.searchParams.set('schema', env.DATABASE_SCHEMA);

export default defineConfig({
  schema: path.join('prisma', 'schema'),
  migrations: {
    path: path.join('prisma', 'migrations'),
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: databaseUrl.toString(),
  },
});
