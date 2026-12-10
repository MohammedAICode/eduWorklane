export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 30;
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const RESERVED_SLUGS = [
  'www',
  'api',
  'admin',
  'console',
  'app',
  'hub',
  'core',
  'studio',
  'mail',
  'status',
  'support',
  'help',
  'docs',
  'blog',
] as const;
export const OUTBOX_TYPES = { ADMIN_PROVISION: 'ADMIN_PROVISION' } as const;
export const DEFAULT_PAGE_SIZE = 8;
export const MAX_PAGE_SIZE = 50;
