import { randomUUID } from 'node:crypto';
import { env } from '../../config/env.js';
import { prisma } from '../../db/prisma.js';
import type { PlatformUser } from '../../generated/prisma/client.js';
import type { LoginInput } from '../../schemas/auth.schema.js';
import { AppError } from '../../utils/app-error.js';
import { DUMMY_PASSWORD_HASH } from '../../utils/constants/auth.js';
import { HTTP_STATUS } from '../../utils/constants/http-status.js';
import { MESSAGES } from '../../utils/constants/messages.js';
import { verifyPassword } from '../../utils/password.js';
import {
  type AccessTokenPayload,
  generateRefreshToken,
  hashRefreshToken,
  signAccessToken,
} from '../../utils/token.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  mustChangePassword: boolean;
}

const invalidSession = () => new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.INVALID_SESSION);

const newSessionData = (userId: string, deviceId: string) => {
  const refreshToken = generateRefreshToken();
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_HOURS * 60 * 60 * 1000);
  return {
    refreshToken,
    data: { userId, deviceId, tokenHash: hashRefreshToken(refreshToken), expiresAt },
  };
};

const toTokens = async (
  user: PlatformUser,
  sessionId: string,
  deviceId: string,
  refreshToken: string,
): Promise<AuthTokens> => ({
  refreshToken,
  mustChangePassword: user.mustChangePassword,
  accessToken: await signAccessToken({
    userId: user.id,
    sessionId,
    deviceId,
    role: user.role,
    permissions: user.permissions,
    tokenVersion: user.tokenVersion,
  }),
});

export const login = async ({ username, password }: LoginInput): Promise<AuthTokens> => {
  const user = await prisma.platformUser.findUnique({ where: { username } });
  const passwordMatches = await verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
  if (!user || !user.isActive || !passwordMatches) {
    throw new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.INVALID_CREDENTIALS);
  }
  const { refreshToken, data } = newSessionData(user.id, randomUUID());
  const session = await prisma.refreshToken.create({ data });
  return toTokens(user, session.id, data.deviceId, refreshToken);
};

export const refreshSession = async (rawToken: string | undefined): Promise<AuthTokens> => {
  if (!rawToken) throw invalidSession();
  const session = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashRefreshToken(rawToken) },
    include: { user: true },
  });
  if (!session) throw invalidSession();
  if (session.expiresAt <= new Date() || !session.user.isActive) {
    await prisma.refreshToken.deleteMany({ where: { id: session.id } });
    throw invalidSession();
  }
  const { refreshToken, data } = newSessionData(session.userId, session.deviceId);
  const created = await prisma.$transaction(async (tx) => {
    const { count } = await tx.refreshToken.deleteMany({ where: { id: session.id } });
    if (count === 0) throw invalidSession();
    return tx.refreshToken.create({ data });
  });
  return toTokens(session.user, created.id, session.deviceId, refreshToken);
};

export const logout = async (rawToken: string | undefined): Promise<void> => {
  if (!rawToken) return;
  await prisma.refreshToken.deleteMany({ where: { tokenHash: hashRefreshToken(rawToken) } });
};

export const validateSession = async (auth: AccessTokenPayload): Promise<void> => {
  const session = await prisma.refreshToken.findUnique({
    where: { id: auth.sessionId },
    include: { user: true },
  });
  const valid =
    session &&
    session.userId === auth.userId &&
    session.expiresAt > new Date() &&
    session.user.isActive &&
    session.user.tokenVersion === auth.tokenVersion;
  if (!valid) throw invalidSession();
};

export const getProfile = async (userId: string) => {
  const user = await prisma.platformUser.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      fullName: true,
      role: true,
      permissions: true,
      mustChangePassword: true,
    },
  });
  if (!user) throw invalidSession();
  return user;
};
