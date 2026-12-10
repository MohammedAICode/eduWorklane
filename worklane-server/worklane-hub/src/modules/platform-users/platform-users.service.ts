import { prisma } from '../../db/prisma.js';
import { PlatformRole } from '../../generated/prisma/enums.js';
import type {
  CreatePlatformUserInput,
  PlatformUserStatusInput,
  UpdatePlatformUserInput,
} from '../../schemas/platform-user.schema.js';
import type { AccessTokenPayload } from '../../utils/token.js';
import { AppError } from '../../utils/app-error.js';
import { HTTP_STATUS } from '../../utils/constants/http-status.js';
import { MESSAGES } from '../../utils/constants/messages.js';
import { hashPassword } from '../../utils/password.js';

const publicFields = {
  id: true,
  username: true,
  fullName: true,
  role: true,
  permissions: true,
  isActive: true,
  mustChangePassword: true,
  createdAt: true,
} as const;

export const ensureSuperUser = async (
  username: string,
  password: string,
  fullName = 'Platform Owner',
): Promise<boolean> => {
  const existing = await prisma.platformUser.findUnique({ where: { username } });
  if (existing) return false;
  await prisma.platformUser.create({
    data: {
      username,
      fullName,
      passwordHash: await hashPassword(password),
      role: PlatformRole.SUPER,
    },
  });
  return true;
};

const loadEditable = async (id: string, actor: AccessTokenPayload) => {
  const target = await prisma.platformUser.findUnique({ where: { id } });
  if (!target) throw new AppError(HTTP_STATUS.NOT_FOUND, MESSAGES.OWNER_NOT_FOUND);
  if (target.role === PlatformRole.SUPER && target.id !== actor.userId) {
    throw new AppError(HTTP_STATUS.FORBIDDEN, MESSAGES.SUPER_PROTECTED);
  }
  return target;
};

export const listPlatformUsers = () =>
  prisma.platformUser.findMany({
    select: publicFields,
    orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
  });

export const createPlatformUser = async ({ password, ...data }: CreatePlatformUserInput) => {
  if (await prisma.platformUser.findUnique({ where: { username: data.username } })) {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.USERNAME_TAKEN);
  }
  return prisma.platformUser.create({
    data: { ...data, passwordHash: await hashPassword(password), role: PlatformRole.MEMBER },
    select: publicFields,
  });
};

export const updatePlatformUser = async (
  id: string,
  actor: AccessTokenPayload,
  input: UpdatePlatformUserInput,
) => {
  const target = await loadEditable(id, actor);
  const permissionsChanged = target.role === PlatformRole.MEMBER && input.permissions !== undefined;
  return prisma.platformUser.update({
    where: { id },
    data: {
      fullName: input.fullName,
      permissions: target.role === PlatformRole.MEMBER ? input.permissions : undefined,
      tokenVersion: permissionsChanged ? { increment: 1 } : undefined,
    },
    select: publicFields,
  });
};

export const setPlatformUserStatus = async (
  id: string,
  actor: AccessTokenPayload,
  { isActive }: PlatformUserStatusInput,
) => {
  const target = await loadEditable(id, actor);
  if (target.role === PlatformRole.SUPER) {
    throw new AppError(HTTP_STATUS.FORBIDDEN, MESSAGES.SUPER_PROTECTED);
  }
  const [user] = await prisma.$transaction([
    prisma.platformUser.update({
      where: { id },
      data: { isActive, tokenVersion: { increment: 1 } },
      select: publicFields,
    }),
    ...(isActive ? [] : [prisma.refreshToken.deleteMany({ where: { userId: id } })]),
  ]);
  return user;
};
