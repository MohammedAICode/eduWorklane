import { API_PATHS } from '../constants/api';
import type { ApiResponse } from '../types/api';
import type {
  CreateTenantPayload,
  Tenant,
  TenantList,
  TenantQuery,
  TenantStatus,
  UpdateTenantPayload,
} from '../types/tenant';
import { api } from './api';

export const listTenants = async ({ status, search, page, pageSize }: TenantQuery) =>
  (
    await api.get<ApiResponse<TenantList>>(API_PATHS.TENANTS, {
      params: { status, search: search || undefined, page, pageSize },
    })
  ).data;

export const createTenant = async (payload: CreateTenantPayload) =>
  (await api.post<ApiResponse<Tenant>>(API_PATHS.TENANTS, payload)).data;

export const updateTenant = async (id: string, payload: UpdateTenantPayload) =>
  (await api.patch<ApiResponse<Tenant>>(`${API_PATHS.TENANTS}/${id}`, payload)).data;

export const setTenantStatus = async (id: string, status: Exclude<TenantStatus, 'PROVISIONING'>) =>
  (await api.patch<ApiResponse<Tenant>>(`${API_PATHS.TENANTS}/${id}/status`, { status })).data;
