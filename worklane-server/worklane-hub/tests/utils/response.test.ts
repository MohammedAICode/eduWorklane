import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { HTTP_STATUS } from '../../src/utils/constants/http-status.js';
import { MESSAGES } from '../../src/utils/constants/messages.js';
import { sendError, sendSuccess } from '../../src/utils/response.js';

const app = express();
app.get('/ok', (_req, res) => {
  sendSuccess(res, { id: 1 });
});
app.get('/created', (_req, res) => {
  sendSuccess(res, {}, MESSAGES.SUCCESS, HTTP_STATUS.CREATED);
});
app.get('/fail', (_req, res) => {
  sendError(res, HTTP_STATUS.FORBIDDEN, MESSAGES.FORBIDDEN);
});

describe('response helpers', () => {
  it('sendSuccess wraps data with error=false', async () => {
    const res = await request(app).get('/ok');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ error: false, data: { id: 1 }, message: 'Success' });
  });

  it('sendSuccess accepts a custom status', async () => {
    const res = await request(app).get('/created');
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ error: false, data: {}, message: 'Success' });
  });

  it('sendError wraps the message with error=true and empty data', async () => {
    const res = await request(app).get('/fail');
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: true, data: {}, message: 'Forbidden' });
  });
});
