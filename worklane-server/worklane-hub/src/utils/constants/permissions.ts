export const PERMISSIONS = {
  TENANT_READ: 'tenant:read',
  TENANT_CREATE: 'tenant:create',
  TENANT_UPDATE: 'tenant:update',
  TENANT_SUSPEND: 'tenant:suspend',
  PLATFORM_USER_MANAGE: 'platform-user:manage',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS = Object.values(PERMISSIONS) as [Permission, ...Permission[]];
