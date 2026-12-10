import { API_PATHS } from '../constants/api';
import type { ApiResponse } from '../types/api';
import type { LoginData, LoginPayload, UpdatePasswordPayload, User } from '../types/auth';
import { api } from './api';

type Empty = Record<string, never>;

export const login = async (payload: LoginPayload): Promise<ApiResponse<LoginData>> =>
  (await api.post<ApiResponse<LoginData>>(API_PATHS.LOGIN, payload)).data;

export const refresh = async (): Promise<ApiResponse<LoginData>> =>
  (await api.post<ApiResponse<LoginData>>(API_PATHS.REFRESH)).data;

export const logout = async (): Promise<ApiResponse<Empty>> =>
  (await api.post<ApiResponse<Empty>>(API_PATHS.LOGOUT)).data;

export const forgetPassword = async (username: string): Promise<ApiResponse<Empty>> =>
  (await api.post<ApiResponse<Empty>>(API_PATHS.FORGET_PASSWORD, { username })).data;

export const updatePassword = async (payload: UpdatePasswordPayload): Promise<ApiResponse<Empty>> =>
  (await api.patch<ApiResponse<Empty>>(API_PATHS.UPDATE_PASSWORD, payload)).data;

export const getMe = async (): Promise<ApiResponse<User>> =>
  (await api.get<ApiResponse<User>>(API_PATHS.ME)).data;
