import { apiClient, type QueryParams } from "@/lib/api-client";
import type { AnalyticsOverview, AnalyticsParams } from "@/types/api";

export const analyticsService = {
  async overview(params: AnalyticsParams = {}, signal?: AbortSignal) {
    return (
      await apiClient.get<AnalyticsOverview>("/analytics/overview", params as QueryParams, signal)
    ).data;
  },
};
