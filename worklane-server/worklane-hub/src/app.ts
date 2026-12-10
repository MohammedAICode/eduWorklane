import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { platformUserRoutes } from './modules/platform-users/platform-users.routes.js';
import { tenantRoutes } from './modules/tenants/tenants.routes.js';
import { sendSuccess } from './utils/response.js';

export const app = express();

app.use(cors({ origin: env.CORS_ORIGIN.split(','), credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/health', (_req, res) => {
  sendSuccess(res, { service: 'worklane-hub' });
});

app.use('/auth', authRoutes);
app.use('/tenants', tenantRoutes);
app.use('/platform-users', platformUserRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
