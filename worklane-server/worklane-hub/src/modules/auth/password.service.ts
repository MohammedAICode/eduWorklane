import { prisma } from '../../db/prisma.js';
import {
  ApprovalRequestStatus,
  ApprovalRequestType,
  PlatformRole,
} from '../../generated/prisma/enums.js';
import type { ForgetPasswordInput, UpdatePasswordInput } from '../../schemas/auth.schema.js';
import { AppError } from '../../utils/app-error.js';
import { RESET_REQUEST_TTL_HOURS } from '../../utils/constants/auth.js';
import { HTTP_STATUS } from '../../utils/constants/http-status.js';
import { MESSAGES } from '../../utils/constants/messages.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import type { AccessTokenPayload } from '../../utils/token.js';

export const updatePassword = async (
  auth: AccessTokenPayload,
  { currentPassword, newPassword }: UpdatePasswordInput,
): Promise<void> => {
  const user = await prisma.platformUser.findUnique({ where: { id: auth.userId } });
  if (!user) throw new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.INVALID_SESSION);
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, MESSAGES.CURRENT_PASSWORD_INCORRECT);
  }
  const passwordHash = await hashPassword(newPassword);
  await prisma.$transaction([
    prisma.platformUser.update({
      where: { id: user.id },
      data: { passwordHash, mustChangePassword: false },
    }),
    prisma.refreshToken.deleteMany({ where: { userId: user.id, id: { not: auth.sessionId } } }),
  ]);
};

export const requestPasswordReset = async ({ username }: ForgetPasswordInput): Promise<void> => {
  const user = await prisma.platformUser.findUnique({ where: { username } });
  if (!user || !user.isActive || user.role === PlatformRole.SUPER) return;
  const pending = await prisma.approvalRequest.findFirst({
    where: {
      targetUserId: user.id,
      type: ApprovalRequestType.PASSWORD_RESET,
      status: ApprovalRequestStatus.PENDING,
      expiresAt: { gt: new Date() },
    },
  });
  if (pending) return;
  await prisma.approvalRequest.create({
    data: {
      type: ApprovalRequestType.PASSWORD_RESET,
      targetUserId: user.id,
      expiresAt: new Date(Date.now() + RESET_REQUEST_TTL_HOURS * 60 * 60 * 1000),
    },
  });
};
