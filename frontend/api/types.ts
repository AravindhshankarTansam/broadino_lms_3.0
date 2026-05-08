export interface User {
  id: number;
  email: string;
  role: string;
  name?: string;
  username?: string;
  registerNo?: string;
  organization?: { id: number; name: string };
  institution?: { id: number; name: string };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  csrfToken?: string;
}