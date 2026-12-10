import { SignJWT } from 'jose';
import { describe, expect, it } from 'vitest';
import {
  generateRefreshToken,
  hashRefreshToken,
  signAccessToken,
  verifyAccessToken,
} from '../../src/utils/token.js';

const payload = {
  userId: 'u1',
  sessionId: 's1',
  deviceId: 'd1',
  role: 'SUPER',
  permissions: ['tenant:create'],
  tokenVersion: 3,
};

describe('access token', () => {
  it('round-trips the payload', async () => {
    const token = await signAccessToken(payload);
    expect(await verifyAccessToken(token)).toEqual(payload);
  });

  it('rejects a tampered token', async () => {
    const token = await signAccessToken(payload);
    await expect(verifyAccessToken(`${token}x`)).rejects.toThrow();
  });

  it('rejects a token for another audience', async () => {
    const secret = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET);
    const token = await new SignJWT({ sid: 's' })
      .setProtectedHeader({ alg: 'HS256' })
      .setAudience('worklane-core')
      .setIssuer('worklane-hub')
      .setExpirationTime('5m')
      .sign(secret);
    await expect(verifyAccessToken(token)).rejects.toThrow();
  });
});

describe('refresh token', () => {
  it('generates unique random tokens', () => {
    expect(generateRefreshToken()).not.toBe(generateRefreshToken());
    expect(generateRefreshToken()).toHaveLength(96);
  });

  it('hashes deterministically and never returns the raw token', () => {
    const raw = generateRefreshToken();
    expect(hashRefreshToken(raw)).toBe(hashRefreshToken(raw));
    expect(hashRefreshToken(raw)).not.toBe(raw);
    expect(hashRefreshToken(raw)).toHaveLength(64);
  });
});
