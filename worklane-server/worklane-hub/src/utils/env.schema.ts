import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production']),
  PORT: z.coerce.number().int().positive().default(4001),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  DATABASE_URL: z.string().min(1),
  DATABASE_SCHEMA: z.string().min(1).default('hub'),
  JWT_ACCESS_SECRET: z.string().min(32),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:5173'),
  ACCESS_TOKEN_TTL_MINUTES: z.coerce.number().int().positive().default(10),
  REFRESH_TOKEN_TTL_HOURS: z.coerce.number().int().positive().default(6),
  SEED_SUPER_USERNAME: z.string().optional(),
  SEED_SUPER_PASSWORD: z.string().optional(),
  SEED_SUPER_NAME: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;
