import { apiClient, type QueryParams } from "@/lib/api-client";
import type { PatientInput } from "@/lib/validations/patient";
import type { Paginated, Patient, PatientFilterOptions, PatientListParams } from "@/types/api";

export const patientsService = {
  async list(params: PatientListParams, signal?: AbortSignal): Promise<Paginated<Patient>> {
    const res = await apiClient.get<Patient[]>("/patients", params as QueryParams, signal);
    return { data: res.data, meta: res.meta! };
  },
  async get(id: string, signal?: AbortSignal) {
    return (await apiClient.get<Patient>(`/patients/${id}`, undefined, signal)).data;
  },
  async create(input: PatientInput) {
    return (await apiClient.post<Patient>("/patients", input)).data;
  },
  async update(id: string, input: Partial<PatientInput>) {
    return (await apiClient.patch<Patient>(`/patients/${id}`, input)).data;
  },
  async remove(id: string) {
    await apiClient.delete(`/patients/${id}`);
  },
  async filters(signal?: AbortSignal) {
    return (await apiClient.get<PatientFilterOptions>("/patients/filters", undefined, signal)).data;
  },
};
