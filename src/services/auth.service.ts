import { apiClient } from "@/lib/api-client";
import type { Admin } from "@/types/api";
import type { LoginInput } from "@/lib/validations/auth";

export const authService = {
  async login(credentials: LoginInput) {
    const res = await apiClient.post<{ admin: Admin }>("/auth/login", credentials, {
      skipAuthRedirect: true,
    });
    return res.data.admin;
  },
  async logout() {
    await apiClient.post("/auth/logout", undefined, { skipAuthRedirect: true });
  },
  async me(signal?: AbortSignal) {
    const res = await apiClient.get<{ admin: Admin }>("/auth/me", undefined, signal);
    return res.data.admin;
  },
};
