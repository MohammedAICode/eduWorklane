import { z } from 'zod';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../utils/constants/auth.js';

const username = z.string().trim().min(1);
const newPassword = z.string().min(MIN_PASSWORD_LENGTH).max(MAX_PASSWORD_LENGTH);

export const loginSchema = z.object({
  username,
  password: z.string().min(1).max(MAX_PASSWORD_LENGTH),
});

export const forgetPasswordSchema = z.object({ username });

export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(MAX_PASSWORD_LENGTH),
    newPassword,
  })
  .refine((data) => data.currentPassword !== data.newPassword, { path: ['newPassword'] });

export type LoginInput = z.infer<typeof loginSchema>;
export type ForgetPasswordInput = z.infer<typeof forgetPasswordSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
