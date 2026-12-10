import { SUPER_ROLE } from '../constants/permissions';
import type { User } from '../types/auth';

export const hasPermission = (user: User | null, permission: string): boolean =>
  !!user && (user.role === SUPER_ROLE || user.permissions.includes(permission));
