import { describe, expect, it } from 'vitest';
import { formatDate, getInitials } from '../../src/utils/format';
import { hasPermission } from '../../src/utils/permissions';

const user = (role: string, permissions: string[]) =>
  ({
    id: '1',
    username: 'u',
    fullName: 'U',
    role,
    permissions,
    mustChangePassword: false,
  }) as never;

describe('format and permission helpers', () => {
  it('builds initials from the first two words', () => {
    expect(getInitials('City Care Hospital')).toBe('CC');
    expect(getInitials('  rahul ')).toBe('R');
    expect(getInitials('')).toBe('');
  });

  it('formats a date', () => {
    expect(formatDate('2026-10-14T10:00:00.000Z')).toMatch(/Oct 14, 2026/);
  });

  it('gives SUPER every permission and checks the list for others', () => {
    expect(hasPermission(user('SUPER', []), 'tenant:read')).toBe(true);
    expect(hasPermission(user('MEMBER', ['tenant:read']), 'tenant:read')).toBe(true);
    expect(hasPermission(user('MEMBER', []), 'tenant:read')).toBe(false);
    expect(hasPermission(null, 'tenant:read')).toBe(false);
  });
});
