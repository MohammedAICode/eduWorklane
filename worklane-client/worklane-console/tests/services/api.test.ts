import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api, setSessionExpiredHandler } from '../../src/services/api';

type Handler = (config: InternalAxiosRequestConfig) => number;

const useAdapter = (statusFor: Handler) => {
  const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => {
    const status = statusFor(config);
    const response = { data: {}, status, statusText: '', headers: {}, config };
    if (status >= 400) {
      throw new AxiosError('failed', undefined, config, undefined, response);
    }
    return response;
  });
  api.defaults.adapter = adapter;
  return adapter;
};

const urls = (adapter: ReturnType<typeof useAdapter>) =>
  adapter.mock.calls.map(([config]) => config.url);

describe('api client', () => {
  const expired = vi.fn();

  beforeEach(() => {
    expired.mockReset();
    setSessionExpiredHandler(expired);
  });

  it('sends cookies with every request', () => {
    expect(api.defaults.withCredentials).toBe(true);
  });

  it('refreshes once and retries the request after a 401', async () => {
    let meCalls = 0;
    const adapter = useAdapter((config) =>
      config.url === '/auth/me' && meCalls++ === 0 ? 401 : 200,
    );
    const response = await api.get('/auth/me');
    expect(response.status).toBe(200);
    expect(urls(adapter)).toEqual(['/auth/me', '/auth/refresh', '/auth/me']);
    expect(expired).not.toHaveBeenCalled();
  });

  it('shares one refresh between concurrent 401s', async () => {
    const seen = new Set<string>();
    const adapter = useAdapter((config) => {
      const first = !seen.has(config.url!);
      seen.add(config.url!);
      return first && config.url !== '/auth/refresh' ? 401 : 200;
    });
    await Promise.all([api.get('/a'), api.get('/b')]);
    expect(urls(adapter).filter((url) => url === '/auth/refresh')).toHaveLength(1);
  });

  it('calls the session-expired handler and rejects when refresh fails', async () => {
    useAdapter(() => 401);
    await expect(api.get('/auth/me')).rejects.toMatchObject({ response: { status: 401 } });
    expect(expired).toHaveBeenCalledOnce();
  });

  it('does not loop when the retried request is still 401', async () => {
    const adapter = useAdapter((config) => (config.url === '/auth/refresh' ? 200 : 401));
    await expect(api.get('/auth/me')).rejects.toMatchObject({ response: { status: 401 } });
    expect(urls(adapter)).toEqual(['/auth/me', '/auth/refresh', '/auth/me']);
  });

  it.each(['/auth/login', '/auth/logout', '/auth/forget-password'])(
    'does not try to refresh when %s returns 401',
    async (path) => {
      const adapter = useAdapter(() => 401);
      await expect(api.post(path)).rejects.toMatchObject({ response: { status: 401 } });
      expect(urls(adapter)).toEqual([path]);
      expect(expired).not.toHaveBeenCalled();
    },
  );

  it('passes other errors through without refreshing', async () => {
    const adapter = useAdapter(() => 500);
    await expect(api.get('/auth/me')).rejects.toMatchObject({ response: { status: 500 } });
    expect(urls(adapter)).toEqual(['/auth/me']);
  });
});
