export interface Owner {
  id: string;
  username: string;
  fullName: string;
  role: 'SUPER' | 'MEMBER';
  permissions: string[];
  isActive: boolean;
  createdAt: string;
}

export interface CreateOwnerPayload {
  fullName: string;
  username: string;
  password: string;
  permissions: string[];
}

export interface UpdateOwnerPayload {
  fullName: string;
  permissions: string[];
}
