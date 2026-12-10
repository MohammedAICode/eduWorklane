import { FiBriefcase, FiUsers } from 'react-icons/fi';
import { PERMISSIONS } from './permissions';
import { ROUTES } from './routes';

export const WORKSPACE_DOMAIN = '.worklane.app';
export const TENANT_PAGE_SIZE = 8;

export const NAV_ITEMS = [
  {
    label: 'Tenants',
    path: ROUTES.TENANTS,
    icon: FiBriefcase,
    permission: PERMISSIONS.TENANT_READ,
  },
  {
    label: 'Owners',
    path: ROUTES.OWNERS,
    icon: FiUsers,
    permission: PERMISSIONS.PLATFORM_USER_MANAGE,
  },
] as const;

export const TENANT_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'PROVISIONING', label: 'Pending' },
  { key: 'SUSPENDED', label: 'Inactive' },
] as const;

export const STATUS_LABELS = {
  ACTIVE: 'Active',
  PROVISIONING: 'Pending',
  SUSPENDED: 'Inactive',
} as const;

export const TEXT = {
  consoleTag: 'CONSOLE',
  manage: 'MANAGE',
  signOut: 'Sign out',
  tenants: {
    title: 'Tenants',
    subtitle: 'Create workspaces for your customers and manage their admins.',
    newTenant: 'New tenant',
    search: 'Search by tenant or admin',
    empty: 'No tenants found.',
    columns: ['TENANT', 'ADMIN', 'STATUS', 'CREATED'],
    showing: (from: number, to: number, total: number) =>
      `Showing ${from}–${to} of ${total} tenants`,
    createTitle: 'New tenant',
    createSubtitle: 'Set up a workspace and its admin.',
    editTitle: 'Edit tenant',
    editSubtitle: 'Update the tenant and its admin details.',
    details: 'Tenant details',
    detailsHint: 'Basic information about your customer’s business.',
    name: 'Tenant name',
    slug: 'Workspace URL',
    slugHint: 'Admins and members will sign in at this address.',
    admin: 'Admin',
    adminHint:
      'The admin manages the tenant in the app. Their account is created once the workspace is ready.',
    adminName: 'Full name',
    adminEmail: 'Email address',
    adminPhone: 'WhatsApp number',
    create: 'Create tenant',
    save: 'Save changes',
    cancel: 'Cancel',
    deactivateTitle: (name: string) => `Deactivate ${name}?`,
    deactivateBody:
      'Its admin and members will be signed out and cannot sign in until it is activated again.',
    deactivate: 'Deactivate',
    activateBody: 'Its admin and members will be able to sign in again.',
    activate: 'Activate',
    edit: 'Edit tenant',
    pendingHint: 'Waiting for the workspace to be set up',
  },
  owners: {
    title: 'Owners',
    subtitle: 'People who can sign in to this console and what they can do.',
    newOwner: 'New owner',
    columns: ['OWNER', 'USERNAME', 'ACCESS', 'STATUS'],
    superBadge: 'Super',
    fullAccess: 'Full access',
    createTitle: 'New owner',
    createSubtitle: 'Give someone access to this console.',
    editTitle: 'Edit owner',
    editSubtitle: 'Update their name and what they can do.',
    fullName: 'Full name',
    username: 'Username',
    password: 'Temporary password',
    passwordHint: 'They must change it the first time they sign in.',
    permissions: 'Permissions',
    create: 'Create owner',
    save: 'Save changes',
    deactivate: 'Deactivate',
    activate: 'Activate',
    deactivateBody: 'They will be signed out everywhere and cannot sign in until activated again.',
    activateBody: 'They will be able to sign in again.',
  },
  empty: 'Nothing here yet.',
  previous: 'Previous',
  next: 'Next',
  close: 'Close',
} as const;
