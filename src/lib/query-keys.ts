import type { AnalyticsParams, DoctorListParams, PatientListParams } from "@/types/api";

/**
 * Hierarchical query keys. Invalidating a prefix (e.g. `queryKeys.doctors.all`)
 * refreshes every list, detail and nested query beneath it.
 */
export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  doctors: {
    all: ["doctors"] as const,
    list: (params: DoctorListParams) => ["doctors", "list", params] as const,
    detail: (id: string) => ["doctors", "detail", id] as const,
    patients: (id: string, params: PatientListParams) =>
      ["doctors", "detail", id, "patients", params] as const,
    filters: ["doctors", "filters"] as const,
    picker: (search: string) => ["doctors", "picker", search] as const,
  },
  patients: {
    all: ["patients"] as const,
    list: (params: PatientListParams) => ["patients", "list", params] as const,
    filters: ["patients", "filters"] as const,
  },
  analytics: {
    all: ["analytics"] as const,
    overview: (params: AnalyticsParams) => ["analytics", "overview", params] as const,
  },
};
