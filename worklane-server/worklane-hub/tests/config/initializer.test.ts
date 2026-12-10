import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/modules/health/health.service.js', () => ({ checkDatabase: vi.fn() }));
vi.mock('../../src/utils/logger.js', () => ({
  logger: { info: vi.fn(), error: vi.fn(), fatal: vi.fn() },
}));

import { runInitializer } from '../../src/config/initializer.js';
import { logger } from '../../src/utils/logger.js';

describe('runInitializer', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it('logs each passing check and resolves', async () => {
    await runInitializer([
      { name: 'database', check: async () => {} },
      { name: 'cache', check: async () => {} },
    ]);
    expect(logger.info).toHaveBeenCalledWith('database connection ok');
    expect(logger.info).toHaveBeenCalledWith('cache connection ok');
    expect(logger.info).toHaveBeenCalledWith('all connections ok');
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('logs a failing check, still runs the others, and rejects', async () => {
    const cache = vi.fn(async () => {});
    await expect(
      runInitializer([
        {
          name: 'database',
          check: async () => {
            throw new Error('refused');
          },
        },
        { name: 'cache', check: cache },
      ]),
    ).rejects.toThrow('connection checks failed');
    expect(cache).toHaveBeenCalledOnce();
    expect(logger.error).toHaveBeenCalledWith(expect.anything(), 'database connection failed');
    expect(logger.info).toHaveBeenCalledWith('cache connection ok');
    expect(logger.info).not.toHaveBeenCalledWith('all connections ok');
  });

  it('fails a check that never settles', async () => {
    vi.useFakeTimers();
    const pending = runInitializer([{ name: 'database', check: () => new Promise(() => {}) }]);
    const assertion = expect(pending).rejects.toThrow('connection checks failed');
    await vi.advanceTimersByTimeAsync(5000);
    await assertion;
    expect(logger.error).toHaveBeenCalledWith(expect.anything(), 'database connection failed');
  });
});
