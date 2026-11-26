"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { analyticsService } from "@/services/analytics.service";
import type { AnalyticsParams } from "@/types/api";

export function useAnalyticsOverview(params: AnalyticsParams) {
  return useQuery({
    queryKey: queryKeys.analytics.overview(params),
    queryFn: ({ signal }) => analyticsService.overview(params, signal),
    // Keep the previous render while a new period loads (no skeleton flash).
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
