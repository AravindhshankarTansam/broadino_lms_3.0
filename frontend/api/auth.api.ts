import { apiFetch } from "./client";
import { ApiResponse, User } from "./types";

export const loginApi = async (email: string, password: string) => {
  return apiFetch<ApiResponse<User>>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
};

export const logoutApi = async () => {
  return apiFetch<ApiResponse<null>>("/auth/logout", {
    method: "POST",
  });
};

export const meApi = async () => {
  return apiFetch<ApiResponse<User>>("/auth/me");
};