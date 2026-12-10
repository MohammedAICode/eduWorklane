import { prisma } from '../../db/prisma.js';

export const checkDatabase = async (): Promise<void> => {
  await prisma.$queryRaw`SELECT 1`;
};
