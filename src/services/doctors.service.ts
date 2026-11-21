import { apiClient, type QueryParams } from "@/lib/api-client";
import type { DoctorInput } from "@/lib/validations/doctor";
import type { PatientForDoctorInput } from "@/lib/validations/patient";
import type {
  Doctor,
  DoctorFilterOptions,
  DoctorListParams,
  Paginated,
  Patient,
  PatientListParams,
} from "@/types/api";

function paginated<T>(res: { data: T[]; meta?: Paginated<T>["meta"] }): Paginated<T> {
  return { data: res.data, meta: res.meta! };
}

export const doctorsService = {
  async list(params: DoctorListParams, signal?: AbortSignal) {
    return paginated(await apiClient.get<Doctor[]>("/doctors", params as QueryParams, signal));
  },
  async get(id: string, signal?: AbortSignal) {
    return (await apiClient.get<Doctor>(`/doctors/${id}`, undefined, signal)).data;
  },
  async create(input: DoctorInput) {
    return (await apiClient.post<Doctor>("/doctors", input)).data;
  },
  async update(id: string, input: Partial<DoctorInput>) {
    return (await apiClient.patch<Doctor>(`/doctors/${id}`, input)).data;
  },
  async remove(id: string) {
    await apiClient.delete(`/doctors/${id}`);
  },
  async filters(signal?: AbortSignal) {
    return (await apiClient.get<DoctorFilterOptions>("/doctors/filters", undefined, signal)).data;
  },
  async listPatients(id: string, params: PatientListParams, signal?: AbortSignal) {
    return paginated(
      await apiClient.get<Patient[]>(`/doctors/${id}/patients`, params as QueryParams, signal),
    );
  },
  async createPatient(id: string, input: PatientForDoctorInput) {
    return (await apiClient.post<Patient>(`/doctors/${id}/patients`, input)).data;
  },
};
