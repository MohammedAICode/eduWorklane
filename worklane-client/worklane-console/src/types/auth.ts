export interface User {
  id: string;
  username: string;
  fullName: string;
  role: string;
  permissions: string[];
  mustChangePassword: boolean;
}

export interface LoginData {
  mustChangePassword: boolean;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface UpdatePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
