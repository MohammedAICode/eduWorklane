import { describe, expect, it } from 'vitest';
import {
  forgetPasswordSchema,
  loginSchema,
  updatePasswordSchema,
} from '../../src/schemas/auth.schema.js';

describe('loginSchema', () => {
  it('accepts a username and password and trims the username', () => {
    expect(loginSchema.parse({ username: ' owner ', password: 'x' }).username).toBe('owner');
  });

  it('rejects empty fields', () => {
    expect(() => loginSchema.parse({ username: '', password: 'x' })).toThrow();
    expect(() => loginSchema.parse({ username: 'a', password: '' })).toThrow();
  });
});

describe('forgetPasswordSchema', () => {
  it('requires a username', () => {
    expect(forgetPasswordSchema.parse({ username: 'a' })).toEqual({ username: 'a' });
    expect(() => forgetPasswordSchema.parse({})).toThrow();
  });
});

describe('updatePasswordSchema', () => {
  it('accepts a valid change', () => {
    expect(() =>
      updatePasswordSchema.parse({ currentPassword: 'old', newPassword: 'NewPass@123' }),
    ).not.toThrow();
  });

  it('rejects a short new password', () => {
    expect(() =>
      updatePasswordSchema.parse({ currentPassword: 'old', newPassword: 'short' }),
    ).toThrow();
  });

  it('rejects a new password over 72 characters', () => {
    expect(() =>
      updatePasswordSchema.parse({ currentPassword: 'old', newPassword: 'a'.repeat(73) }),
    ).toThrow();
  });

  it('rejects a new password equal to the current one', () => {
    expect(() =>
      updatePasswordSchema.parse({ currentPassword: 'SamePass@1', newPassword: 'SamePass@1' }),
    ).toThrow();
  });
});
