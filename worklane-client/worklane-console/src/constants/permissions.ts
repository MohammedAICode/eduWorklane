export const PERMISSIONS = {
  TENANT_READ: 'tenant:read',
  TENANT_CREATE: 'tenant:create',
  TENANT_UPDATE: 'tenant:update',
  TENANT_SUSPEND: 'tenant:suspend',
  PLATFORM_USER_MANAGE: 'platform-user:manage',
} as const;

export const PERMISSION_OPTIONS = [
  { value: PERMISSIONS.TENANT_READ, label: 'View tenants' },
  { value: PERMISSIONS.TENANT_CREATE, label: 'Create tenants' },
  { value: PERMISSIONS.TENANT_UPDATE, label: 'Edit tenants' },
  { value: PERMISSIONS.TENANT_SUSPEND, label: 'Activate and deactivate tenants' },
  { value: PERMISSIONS.PLATFORM_USER_MANAGE, label: 'Manage owners' },
] as const;

export const SUPER_ROLE = 'SUPER';
