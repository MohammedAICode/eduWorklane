import { describe, expect, it } from 'vitest';
import {
  createPlatformUserSchema,
  platformUserStatusSchema,
  updatePlatformUserSchema,
} from '../../src/schemas/platform-user.schema.js';

const valid = {
  fullName: 'Asha Rao',
  username: 'Asha.Rao',
  password: 'Password@1',
  permissions: ['tenant:read', 'tenant:read'],
};

describe('platform user schemas', () => {
  it('lowercases the username and removes duplicate permissions', () => {
    const parsed = createPlatformUserSchema.parse(valid);
    expect(parsed.username).toBe('asha.rao');
    expect(parsed.permissions).toEqual(['tenant:read']);
  });

  it('rejects unknown permissions, short passwords and bad usernames', () => {
    expect(createPlatformUserSchema.safeParse({ ...valid, permissions: ['nope'] }).success).toBe(
      false,
    );
    expect(createPlatformUserSchema.safeParse({ ...valid, password: 'short' }).success).toBe(false);
    expect(createPlatformUserSchema.safeParse({ ...valid, username: 'a b' }).success).toBe(false);
  });

  it('requires one field on update and a boolean status', () => {
    expect(updatePlatformUserSchema.safeParse({}).success).toBe(false);
    expect(updatePlatformUserSchema.safeParse({ fullName: 'New Name' }).success).toBe(true);
    expect(platformUserStatusSchema.safeParse({ isActive: 'yes' }).success).toBe(false);
  });
});
