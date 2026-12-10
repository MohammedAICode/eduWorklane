export const COOKIE_NAMES = {
  ACCESS: 'wl_access',
  REFRESH: 'wl_refresh',
} as const;

export const REFRESH_COOKIE_PATH = '/auth';
export const TOKEN_AUDIENCE = 'worklane-hub';
export const TOKEN_ISSUER = 'worklane-hub';
export const BCRYPT_ROUNDS = 12;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 72;
export const RESET_REQUEST_TTL_HOURS = 24;
export const DUMMY_PASSWORD_HASH = '$2b$12$olwnTcZa0VCjwtg3cBO7dO0/14G8ySCjiwVF9CuJMkSY/4jp4Gnx.';
