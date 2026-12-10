import { describe, expect, it } from 'vitest';
import { envSchema } from '../../src/utils/env.schema.js';

const base = {
  NODE_ENV: 'development',
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  JWT_ACCESS_SECRET: 'a'.repeat(32),
};

describe('envSchema', () => {
  it('applies defaults for PORT, LOG_LEVEL and DATABASE_SCHEMA', () => {
    const env = envSchema.parse(base);
    expect(env.PORT).toBe(4001);
    expect(env.LOG_LEVEL).toBe('info');
    expect(env.DATABASE_SCHEMA).toBe('hub');
  });

  it('coerces PORT to a number', () => {
    expect(envSchema.parse({ ...base, PORT: '5000' }).PORT).toBe(5000);
  });

  it('rejects an unknown NODE_ENV', () => {
    expect(() => envSchema.parse({ ...base, NODE_ENV: 'staging' })).toThrow();
  });

  it('rejects an invalid LOG_LEVEL', () => {
    expect(() => envSchema.parse({ ...base, LOG_LEVEL: 'loud' })).toThrow();
  });

  it('rejects a missing DATABASE_URL', () => {
    expect(() => envSchema.parse({ NODE_ENV: 'development' })).toThrow();
  });
});

describe('envSchema auth settings', () => {
  const base = {
    NODE_ENV: 'development',
    DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
    JWT_ACCESS_SECRET: 'a'.repeat(32),
  };

  it('defaults token lifetimes to 10 minutes and 6 hours', () => {
    const env = envSchema.parse(base);
    expect(env.ACCESS_TOKEN_TTL_MINUTES).toBe(10);
    expect(env.REFRESH_TOKEN_TTL_HOURS).toBe(6);
  });

  it('rejects a JWT secret shorter than 32 characters', () => {
    expect(() => envSchema.parse({ ...base, JWT_ACCESS_SECRET: 'short' })).toThrow();
  });
});

describe('envSchema cors', () => {
  const base = {
    NODE_ENV: 'development',
    DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
    JWT_ACCESS_SECRET: 'a'.repeat(32),
  };

  it('defaults CORS_ORIGIN to the console dev server', () => {
    expect(envSchema.parse(base).CORS_ORIGIN).toBe('http://localhost:5173');
  });
});
