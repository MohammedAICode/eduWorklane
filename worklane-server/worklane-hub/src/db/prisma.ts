import { PrismaPg } from '@prisma/adapter-pg';
import { env } from '../config/env.js';
import { PrismaClient } from '../generated/prisma/client.js';

const adapter = new PrismaPg(env.DATABASE_URL, { schema: env.DATABASE_SCHEMA });

export const prisma = new PrismaClient({ adapter });
