export type TenantStatus = 'ACTIVE' | 'PROVISIONING' | 'SUSPENDED';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  adminName: string;
  adminEmail: string;
  adminPhone: string | null;
  createdAt: string;
}

export interface TenantList {
  items: Tenant[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<TenantStatus, number>;
}

export interface TenantQuery {
  status?: TenantStatus;
  search?: string;
  page: number;
  pageSize: number;
}

export interface TenantAdminInput {
  fullName: string;
  email: string;
  phone?: string;
}

export interface CreateTenantPayload {
  name: string;
  slug: string;
  admin: TenantAdminInput;
}

export interface UpdateTenantPayload {
  name: string;
  admin: TenantAdminInput;
}
