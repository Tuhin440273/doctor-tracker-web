"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { DoctorInput } from "@/lib/validations/doctor";
import { doctorsService } from "@/services/doctors.service";
import type { DoctorListParams, PatientListParams } from "@/types/api";
import { invalidateClinicalData } from "./invalidate";

export function useDoctors(params: DoctorListParams) {
  return useQuery({
    queryKey: queryKeys.doctors.list(params),
    queryFn: ({ signal }) => doctorsService.list(params, signal),
    placeholderData: keepPreviousData, // keep the old page visible while the next loads
  });
}

export function useDoctor(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.doctors.detail(id ?? ""),
    queryFn: ({ signal }) => doctorsService.get(id!, signal),
    enabled: Boolean(id),
  });
}

export function useDoctorFilters() {
  return useQuery({
    queryKey: queryKeys.doctors.filters,
    queryFn: ({ signal }) => doctorsService.filters(signal),
    staleTime: 5 * 60_000,
  });
}

export function useDoctorPatients(id: string, params: PatientListParams) {
  return useQuery({
    queryKey: queryKeys.doctors.patients(id, params),
    queryFn: ({ signal }) => doctorsService.listPatients(id, params, signal),
    placeholderData: keepPreviousData,
  });
}

/** Lightweight, name-sorted search used by the DoctorPicker combobox. */
export function useDoctorSearch(search: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.doctors.picker(search),
    queryFn: ({ signal }) =>
      doctorsService.list({ search, limit: 20, sortBy: "name", sortOrder: "asc" }, signal),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export function useCreateDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: DoctorInput) => doctorsService.create(input),
    onSuccess: () => invalidateClinicalData(queryClient),
  });
}

export function useUpdateDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<DoctorInput> }) =>
      doctorsService.update(id, input),
    onSuccess: (doctor) => {
      queryClient.setQueryData(queryKeys.doctors.detail(doctor._id), doctor);
      return invalidateClinicalData(queryClient);
    },
  });
}

export function useDeleteDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => doctorsService.remove(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.doctors.detail(id) });
      return invalidateClinicalData(queryClient);
    },
  });
}
