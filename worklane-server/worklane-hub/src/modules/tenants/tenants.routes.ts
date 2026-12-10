import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/permission.middleware.js';
import { PERMISSIONS } from '../../utils/constants/permissions.js';
import * as controller from './tenants.controller.js';

export const tenantRoutes = Router();

tenantRoutes.use(authenticate);
tenantRoutes.get('/', requirePermission(PERMISSIONS.TENANT_READ), controller.list);
tenantRoutes.post('/', requirePermission(PERMISSIONS.TENANT_CREATE), controller.create);
tenantRoutes.patch('/:id', requirePermission(PERMISSIONS.TENANT_UPDATE), controller.update);
tenantRoutes.patch(
  '/:id/status',
  requirePermission(PERMISSIONS.TENANT_SUSPEND),
  controller.setStatus,
);
