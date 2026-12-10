import { API_PATHS } from '../constants/api';
import type { ApiResponse } from '../types/api';
import type { CreateOwnerPayload, Owner, UpdateOwnerPayload } from '../types/owner';
import { api } from './api';

export const listOwners = async () =>
  (await api.get<ApiResponse<{ items: Owner[] }>>(API_PATHS.OWNERS)).data;

export const createOwner = async (payload: CreateOwnerPayload) =>
  (await api.post<ApiResponse<Owner>>(API_PATHS.OWNERS, payload)).data;

export const updateOwner = async (id: string, payload: UpdateOwnerPayload) =>
  (await api.patch<ApiResponse<Owner>>(`${API_PATHS.OWNERS}/${id}`, payload)).data;

export const setOwnerStatus = async (id: string, isActive: boolean) =>
  (await api.patch<ApiResponse<Owner>>(`${API_PATHS.OWNERS}/${id}/status`, { isActive })).data;
