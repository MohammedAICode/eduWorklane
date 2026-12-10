import { z } from 'zod';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../utils/constants/auth.js';
import { ALL_PERMISSIONS } from '../utils/constants/permissions.js';

const permissions = z.array(z.enum(ALL_PERMISSIONS)).transform((list) => [...new Set(list)]);

export const createPlatformUserSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{3,30}$/),
  password: z.string().min(MIN_PASSWORD_LENGTH).max(MAX_PASSWORD_LENGTH),
  permissions,
});

export const updatePlatformUserSchema = z
  .object({ fullName: z.string().trim().min(2).max(100), permissions })
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export const platformUserStatusSchema = z.object({ isActive: z.boolean() });

export type CreatePlatformUserInput = z.infer<typeof createPlatformUserSchema>;
export type UpdatePlatformUserInput = z.infer<typeof updatePlatformUserSchema>;
export type PlatformUserStatusInput = z.infer<typeof platformUserStatusSchema>;
