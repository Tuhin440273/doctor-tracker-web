import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";

/**
 * Doctors embed patient counts and doctor pages embed patient lists, so any
 * patient or doctor change refreshes both domains plus the dashboard.
 * Only queries currently on screen refetch; the rest are marked stale.
 */
export function invalidateClinicalData(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.doctors.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.patients.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all }),
  ]);
}
