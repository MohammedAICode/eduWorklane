import { env } from '../src/config/env.js';
import { prisma } from '../src/db/prisma.js';
import { ensureSuperUser } from '../src/modules/platform-users/platform-users.service.js';
import { logger } from '../src/utils/logger.js';

const main = async (): Promise<void> => {
  const { SEED_SUPER_USERNAME: username, SEED_SUPER_PASSWORD: password } = env;
  if (!username || !password) {
    throw new Error('SEED_SUPER_USERNAME and SEED_SUPER_PASSWORD are required');
  }
  const created = await ensureSuperUser(username, password, env.SEED_SUPER_NAME);
  logger.info(created ? `super user "${username}" created` : `super user "${username}" exists`);
};

main()
  .catch((err) => {
    logger.error({ err }, 'seed failed');
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
