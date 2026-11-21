"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { LoginInput } from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";

export function useCurrentAdmin() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: ({ signal }) => authService.me(signal),
    staleTime: 5 * 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: LoginInput) => authService.login(credentials),
    onSuccess: (admin) => {
      queryClient.clear(); // never reuse data cached by a previous session
      queryClient.setQueryData(queryKeys.auth.me, admin);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      queryClient.cancelQueries();
      queryClient.clear();
    },
  });
}
