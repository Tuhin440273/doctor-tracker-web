"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Info } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/hooks/api/use-auth";
import { ApiError, getErrorMessage } from "@/lib/api-client";
import { safeRedirectPath } from "@/lib/format";
import { loginSchema, type LoginFormValues, type LoginInput } from "@/lib/validations/auth";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeRedirectPath(searchParams.get("next"));
  const sessionExpired = searchParams.get("reason") === "expired";

  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues, unknown, LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate(values, {
      onSuccess: () => {
        router.replace(next);
        router.refresh();
      },
    });
  });

  const serverError = login.error ? describeLoginError(login.error) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {sessionExpired && !serverError && (
        <div
          role="status"
          className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          Your session has ended. Please sign in again.
        </div>
      )}
      {serverError && <Alert>{serverError}</Alert>}

      <FormField id="email" label="Email" error={errors.email?.message} required>
        {(a11y) => (
          <Input
            {...a11y}
            {...register("email")}
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder="admin@example.com"
            autoFocus
          />
        )}
      </FormField>

      <FormField id="password" label="Password" error={errors.password?.message} required>
        {(a11y) => (
          <div className="relative">
            <Input
              {...a11y}
              {...register("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </button>
          </div>
        )}
      </FormField>

      <Button type="submit" className="w-full" loading={login.isPending || login.isSuccess}>
        {login.isPending || login.isSuccess ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

function describeLoginError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.isUnauthorized) return "Invalid email or password.";
    if (error.isRateLimited) return error.message; // "Too many login attempts…"
  }
  return getErrorMessage(error);
}
