import type { RequestHandler } from 'express';
import { idParamSchema } from '../../schemas/common.schema.js';
import {
  createPlatformUserSchema,
  platformUserStatusSchema,
  updatePlatformUserSchema,
} from '../../schemas/platform-user.schema.js';
import { HTTP_STATUS } from '../../utils/constants/http-status.js';
import { MESSAGES } from '../../utils/constants/messages.js';
import { sendSuccess } from '../../utils/response.js';
import * as service from './platform-users.service.js';

export const list: RequestHandler = async (_req, res) => {
  sendSuccess(res, { items: await service.listPlatformUsers() }, MESSAGES.OWNERS_FETCHED);
};

export const create: RequestHandler = async (req, res) => {
  const user = await service.createPlatformUser(createPlatformUserSchema.parse(req.body));
  sendSuccess(res, user, MESSAGES.OWNER_CREATED, HTTP_STATUS.CREATED);
};

export const update: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const user = await service.updatePlatformUser(
    id,
    req.auth!,
    updatePlatformUserSchema.parse(req.body),
  );
  sendSuccess(res, user, MESSAGES.OWNER_UPDATED);
};

export const setStatus: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const user = await service.setPlatformUserStatus(
    id,
    req.auth!,
    platformUserStatusSchema.parse(req.body),
  );
  sendSuccess(res, user, MESSAGES.OWNER_STATUS_UPDATED);
};
