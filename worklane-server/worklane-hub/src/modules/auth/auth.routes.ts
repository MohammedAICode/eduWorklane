import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import * as controller from './auth.controller.js';

export const authRoutes = Router();

authRoutes.post('/login', controller.login);
authRoutes.post('/refresh', controller.refresh);
authRoutes.post('/logout', controller.logout);
authRoutes.post('/forget-password', controller.forgetPassword);
authRoutes.patch('/update-password', authenticate, controller.updatePassword);
authRoutes.get('/me', authenticate, controller.me);
