import { describe, expect, it, vi } from 'vitest';
import { requirePermission } from '../../src/middleware/permission.middleware.js';
import { AppError } from '../../src/utils/app-error.js';

const run = (auth: unknown) => {
  const next = vi.fn();
  const act = () => requirePermission('tenant:read')({ auth } as never, {} as never, next);
  return { act, next };
};

describe('requirePermission', () => {
  it('lets SUPER through without the permission', () => {
    const { act, next } = run({ role: 'SUPER', permissions: [] });
    act();
    expect(next).toHaveBeenCalled();
  });

  it('lets a member with the permission through', () => {
    const { act, next } = run({ role: 'MEMBER', permissions: ['tenant:read'] });
    act();
    expect(next).toHaveBeenCalled();
  });

  it('rejects a member without the permission', () => {
    const { act } = run({ role: 'MEMBER', permissions: ['tenant:create'] });
    expect(act).toThrow(AppError);
  });

  it('rejects when there is no auth', () => {
    expect(run(undefined).act).toThrow(AppError);
  });
});
