import type { RequestHandler } from 'express';
import { idParamSchema } from '../../schemas/common.schema.js';
import {
  createTenantSchema,
  listTenantsSchema,
  tenantStatusSchema,
  updateTenantSchema,
} from '../../schemas/tenant.schema.js';
import { HTTP_STATUS } from '../../utils/constants/http-status.js';
import { MESSAGES } from '../../utils/constants/messages.js';
import { sendSuccess } from '../../utils/response.js';
import * as service from './tenants.service.js';

export const list: RequestHandler = async (req, res) => {
  sendSuccess(
    res,
    await service.listTenants(listTenantsSchema.parse(req.query)),
    MESSAGES.TENANTS_FETCHED,
  );
};

export const create: RequestHandler = async (req, res) => {
  const tenant = await service.createTenant(createTenantSchema.parse(req.body));
  sendSuccess(res, tenant, MESSAGES.TENANT_CREATED, HTTP_STATUS.CREATED);
};

export const update: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  sendSuccess(
    res,
    await service.updateTenant(id, updateTenantSchema.parse(req.body)),
    MESSAGES.TENANT_UPDATED,
  );
};

export const setStatus: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const tenant = await service.setTenantStatus(id, tenantStatusSchema.parse(req.body));
  sendSuccess(res, tenant, MESSAGES.TENANT_STATUS_UPDATED);
};
