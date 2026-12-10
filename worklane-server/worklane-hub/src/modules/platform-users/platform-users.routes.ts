import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/permission.middleware.js';
import { PERMISSIONS } from '../../utils/constants/permissions.js';
import * as controller from './platform-users.controller.js';

export const platformUserRoutes = Router();

platformUserRoutes.use(authenticate, requirePermission(PERMISSIONS.PLATFORM_USER_MANAGE));
platformUserRoutes.get('/', controller.list);
platformUserRoutes.post('/', controller.create);
platformUserRoutes.patch('/:id', controller.update);
platformUserRoutes.patch('/:id/status', controller.setStatus);
