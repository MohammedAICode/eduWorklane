import { createHash, randomBytes } from 'node:crypto';
import { jwtVerify, SignJWT } from 'jose';
import { env } from '../config/env.js';
import { TOKEN_AUDIENCE, TOKEN_ISSUER } from './constants/auth.js';

export interface AccessTokenPayload {
  userId: string;
  sessionId: string;
  deviceId: string;
  role: string;
  permissions: string[];
  tokenVersion: number;
}

const secret = new TextEncoder().encode(env.JWT_ACCESS_SECRET);

export const signAccessToken = (payload: AccessTokenPayload): Promise<string> =>
  new SignJWT({
    sid: payload.sessionId,
    did: payload.deviceId,
    role: payload.role,
    permissions: payload.permissions,
    ver: payload.tokenVersion,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.userId)
    .setIssuer(TOKEN_ISSUER)
    .setAudience(TOKEN_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${env.ACCESS_TOKEN_TTL_MINUTES}m`)
    .sign(secret);

export const verifyAccessToken = async (token: string): Promise<AccessTokenPayload> => {
  const { payload } = await jwtVerify(token, secret, {
    algorithms: ['HS256'],
    issuer: TOKEN_ISSUER,
    audience: TOKEN_AUDIENCE,
  });
  return {
    userId: String(payload.sub),
    sessionId: String(payload.sid),
    deviceId: String(payload.did),
    role: String(payload.role),
    permissions: payload.permissions as string[],
    tokenVersion: Number(payload.ver),
  };
};

export const generateRefreshToken = (): string => randomBytes(48).toString('hex');

export const hashRefreshToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');
