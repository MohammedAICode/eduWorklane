import { app } from './app.js';
import { env } from './config/env.js';
import { runInitializer } from './config/initializer.js';
import { logger } from './utils/logger.js';

const start = async (): Promise<void> => {
  await runInitializer();
  app.listen(env.PORT, () => {
    logger.info(`worklane-hub running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });
};

start().catch(() => {
  logger.fatal('worklane-hub failed to start');
  process.exit(1);
});
