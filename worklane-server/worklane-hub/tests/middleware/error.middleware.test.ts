import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { errorHandler, notFoundHandler } from '../../src/middleware/error.middleware.js';
import { AppError } from '../../src/utils/app-error.js';
import { HTTP_STATUS } from '../../src/utils/constants/http-status.js';
import { MESSAGES } from '../../src/utils/constants/messages.js';

const buildApp = () => {
  const app = express();
  app.get('/app-error', () => {
    throw new AppError(HTTP_STATUS.CONFLICT, MESSAGES.CONFLICT, { field: 'slug' });
  });
  app.get('/zod-error', () => {
    z.object({ name: z.string() }).parse({});
  });
  app.get('/boom', () => {
    throw new Error('secret internal detail');
  });
  app.get('/async-boom', async () => {
    throw new Error('async failure');
  });
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};

describe('error middleware', () => {
  it('maps AppError to its status, message and data', async () => {
    const res = await request(buildApp()).get('/app-error');
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: true, data: { field: 'slug' }, message: 'Conflict' });
  });

  it('maps ZodError to 400 with the issues', async () => {
    const res = await request(buildApp()).get('/zod-error');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe(true);
    expect(res.body.message).toBe('Validation failed');
    expect(res.body.data.issues).toHaveLength(1);
  });

  it('hides unknown error details behind a 500', async () => {
    const res = await request(buildApp()).get('/boom');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: true, data: {}, message: 'Internal server error' });
    expect(JSON.stringify(res.body)).not.toContain('secret');
  });

  it('handles errors thrown from async handlers', async () => {
    const res = await request(buildApp()).get('/async-boom');
    expect(res.status).toBe(500);
    expect(res.body.message).toBe('Internal server error');
  });

  it('returns 404 for an unknown route', async () => {
    const res = await request(buildApp()).get('/missing');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: true, data: {}, message: 'Route not found' });
  });
});
