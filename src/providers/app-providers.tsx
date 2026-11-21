"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { ApiError, setUnauthorizedHandler } from "@/lib/api-client";

/** Client errors (4xx) are deterministic; retrying them only delays feedback. */
function shouldRetry(failureCount: number, error: unknown) {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: { retry: false },
    },
  });
}

export function AppProviders({ children }: { children: ReactNode }) {
  // One QueryClient per browser session (lazy init so it is never shared between requests).
  const [queryClient] = useState(createQueryClient);

  useEffect(() => {
    let redirecting = false;
    // Any 401 outside the login form means the session expired or was revoked.
    setUnauthorizedHandler(() => {
      if (redirecting) return;
      redirecting = true;
      queryClient.cancelQueries();
      queryClient.clear();
      const next = `${window.location.pathname}${window.location.search}`;
      // Clear the stale cookie first so the proxy does not bounce /login back to the app.
      fetch("/api/v1/auth/logout", { method: "POST", credentials: "same-origin" })
        .catch(() => undefined)
        .finally(() => {
          // Deliberate hard navigation: guarantees no in-memory state survives the expired session.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign(`/login?reason=expired&next=${encodeURIComponent(next)}`);
        });
    });
    return () => setUnauthorizedHandler(null);
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="bottom-right" richColors closeButton />
      {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
