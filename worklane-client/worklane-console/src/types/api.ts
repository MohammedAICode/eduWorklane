export interface ApiResponse<T = Record<string, never>> {
  error: boolean;
  data: T;
  message: string;
}
