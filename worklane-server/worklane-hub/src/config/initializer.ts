import { checkDatabase } from '../modules/health/health.service.js';
import { logger } from '../utils/logger.js';

export interface ConnectionCheck {
  name: string;
  check: () => Promise<void>;
}

export const connectionChecks: ConnectionCheck[] = [{ name: 'database', check: checkDatabase }];

const CHECK_TIMEOUT_MS = 5000;

const withTimeout = async (promise: Promise<void>, ms: number): Promise<void> => {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
  });
  try {
    await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
};

const runCheck = async ({ name, check }: ConnectionCheck): Promise<boolean> => {
  try {
    await withTimeout(check(), CHECK_TIMEOUT_MS);
    logger.info(`${name} connection ok`);
    return true;
  } catch (err) {
    logger.error({ err }, `${name} connection failed`);
    return false;
  }
};

export const runInitializer = async (
  checks: ConnectionCheck[] = connectionChecks,
): Promise<void> => {
  logger.info('checking connections');
  const results = await Promise.all(checks.map(runCheck));
  if (results.includes(false)) {
    throw new Error('connection checks failed');
  }
  logger.info('all connections ok');
};
