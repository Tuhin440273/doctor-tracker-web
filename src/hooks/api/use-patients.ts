"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { PatientInput } from "@/lib/validations/patient";
import { doctorsService } from "@/services/doctors.service";
import { patientsService } from "@/services/patients.service";
import type { PatientListParams } from "@/types/api";
import { invalidateClinicalData } from "./invalidate";

export function usePatients(params: PatientListParams) {
  return useQuery({
    queryKey: queryKeys.patients.list(params),
    queryFn: ({ signal }) => patientsService.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function usePatientFilters() {
  return useQuery({
    queryKey: queryKeys.patients.filters,
    queryFn: ({ signal }) => patientsService.filters(signal),
    staleTime: 5 * 60_000,
  });
}

/**
 * Creates a patient. With `lockedDoctorId` it uses the nested
 * POST /doctors/:id/patients endpoint ("add patient under this doctor").
 */
export function useCreatePatient(lockedDoctorId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PatientInput) => {
      if (lockedDoctorId) {
        const { doctor: _doctor, ...body } = input;
        return doctorsService.createPatient(lockedDoctorId, body);
      }
      return patientsService.create(input);
    },
    onSuccess: () => invalidateClinicalData(queryClient),
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<PatientInput> }) =>
      patientsService.update(id, input),
    onSuccess: () => invalidateClinicalData(queryClient),
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => patientsService.remove(id),
    onSuccess: () => invalidateClinicalData(queryClient),
  });
}
