import path from 'node:path';
import dotenv from 'dotenv';
import { envSchema } from '../utils/env.schema.js';

const nodeEnv = process.env.NODE_ENV === 'production' ? 'production' : 'development';

dotenv.config({ path: path.resolve(process.cwd(), `.env.${nodeEnv}`), quiet: true });

export const env = envSchema.parse({ ...process.env, NODE_ENV: nodeEnv });
export const isDev = env.NODE_ENV === 'development';
