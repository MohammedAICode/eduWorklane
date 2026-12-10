import { z } from 'zod';
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  SLUG_MAX_LENGTH,
  SLUG_MIN_LENGTH,
  SLUG_PATTERN,
} from '../utils/constants/tenant.js';

const name = z.string().trim().min(2).max(100);
const adminSchema = z.object({
  fullName: name,
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ]{7,15}$/)
    .optional(),
});

export const createTenantSchema = z.object({
  name,
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(SLUG_MIN_LENGTH)
    .max(SLUG_MAX_LENGTH)
    .regex(SLUG_PATTERN),
  admin: adminSchema,
});

export const updateTenantSchema = z
  .object({ name, admin: adminSchema.partial() })
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export const tenantStatusSchema = z.object({ status: z.enum(['ACTIVE', 'SUSPENDED']) });

export const listTenantsSchema = z.object({
  status: z.enum(['ACTIVE', 'PROVISIONING', 'SUSPENDED']).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export type CreateTenantInput = z.infer<typeof createTenantSchema>;
export type UpdateTenantInput = z.infer<typeof updateTenantSchema>;
export type TenantStatusInput = z.infer<typeof tenantStatusSchema>;
export type ListTenantsInput = z.infer<typeof listTenantsSchema>;
