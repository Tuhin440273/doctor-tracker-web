"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { DoctorPicker } from "@/components/doctors/doctor-picker";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { usePatientFilters, useCreatePatient, useUpdatePatient } from "@/hooks/api/use-patients";
import { ApiError, getErrorMessage } from "@/lib/api-client";
import { GENDER_LABELS, GENDERS } from "@/lib/constants";
import { applyServerFieldErrors } from "@/lib/form-errors";
import {
  patientSchema,
  type PatientFormValues,
  type PatientInput,
} from "@/lib/validations/patient";
import type { DoctorSummary, Patient } from "@/types/api";

const FIELDS = ["name", "age", "gender", "phone", "email", "condition", "doctor"] as const;

interface PatientFormDialogProps {
  open: boolean;
  onClose: () => void;
  /** Present → edit mode. */
  patient?: Patient | null;
  /** Create the patient under this doctor; the doctor field is shown locked. */
  lockedDoctor?: DoctorSummary | null;
}

export function PatientFormDialog({
  open,
  onClose,
  patient,
  lockedDoctor,
}: PatientFormDialogProps) {
  const formId = useId();
  const create = useCreatePatient(lockedDoctor?._id);
  const update = useUpdatePatient();
  const isEdit = Boolean(patient);
  const pending = create.isPending || update.isPending;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      busy={pending}
      size="lg"
      title={isEdit ? "Edit patient" : "Add patient"}
      description={
        isEdit
          ? `Update ${patient!.name}'s record.`
          : lockedDoctor
            ? `Register a new patient under ${lockedDoctor.name}.`
            : "Register a new patient and assign a doctor."
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={pending}>
            {isEdit ? "Save changes" : "Add patient"}
          </Button>
        </>
      }
    >
      <PatientForm
        formId={formId}
        patient={patient}
        lockedDoctor={lockedDoctor}
        onSubmit={async (values) => {
          if (patient) {
            const saved = await update.mutateAsync({ id: patient._id, input: values });
            const reassigned = patient.doctor?._id !== saved.doctor?._id;
            toast.success(
              reassigned && saved.doctor
                ? `Patient reassigned to ${saved.doctor.name}`
                : "Patient updated",
            );
          } else {
            const created = await create.mutateAsync(values);
            toast.success(`${created.name} added`);
          }
          onClose();
        }}
      />
    </Dialog>
  );
}

interface PatientFormProps {
  formId: string;
  patient?: Patient | null;
  lockedDoctor?: DoctorSummary | null;
  onSubmit: (values: PatientInput) => Promise<void>;
}

/** Reusable patient form (create, create-under-doctor, edit with reassignment). */
export function PatientForm({ formId, patient, lockedDoctor, onSubmit }: PatientFormProps) {
  const initialDoctor = lockedDoctor ?? patient?.doctor ?? null;
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorSummary | null>(initialDoctor);
  const { data: filterOptions } = usePatientFilters();
  const conditionListId = `${formId}-conditions`;

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PatientFormValues, unknown, PatientInput>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name: patient?.name ?? "",
      age: patient?.age ?? "",
      gender: patient?.gender ?? "",
      phone: patient?.phone ?? "",
      email: patient?.email ?? "",
      condition: patient?.condition ?? "",
      doctor: initialDoctor?._id ?? "",
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      const mapped = applyServerFieldErrors(error, setError, FIELDS);
      if (!mapped && error instanceof ApiError && error.isNotFound && lockedDoctor) {
        setError("root.server", { message: "This doctor no longer exists." });
        return;
      }
      if (!mapped) setError("root.server", { message: getErrorMessage(error) });
    }
  });

  return (
    <form id={formId} onSubmit={submit} noValidate className="space-y-4">
      {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}

      <div className="grid gap-4 sm:grid-cols-[1fr_7rem_9rem]">
        <FormField id={`${formId}-name`} label="Full name" error={errors.name?.message} required>
          {(a11y) => <Input {...a11y} {...register("name")} placeholder="Jane Doe" autoFocus />}
        </FormField>
        <FormField id={`${formId}-age`} label="Age" error={errors.age?.message} required>
          {(a11y) => (
            <Input
              {...a11y}
              {...register("age")}
              type="number"
              inputMode="numeric"
              min={0}
              max={130}
              step={1}
            />
          )}
        </FormField>
        <FormField id={`${formId}-gender`} label="Gender" error={errors.gender?.message}>
          {(a11y) => (
            <Select {...a11y} {...register("gender")}>
              <option value="">Not specified</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {GENDER_LABELS[g]}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id={`${formId}-phone`} label="Phone" error={errors.phone?.message} required>
          {(a11y) => (
            <Input
              {...a11y}
              {...register("phone")}
              type="tel"
              inputMode="tel"
              placeholder="+1 555-123-4567"
            />
          )}
        </FormField>
        <FormField
          id={`${formId}-email`}
          label="Email"
          error={errors.email?.message}
          hint="Optional"
        >
          {(a11y) => (
            <Input
              {...a11y}
              {...register("email")}
              type="email"
              inputMode="email"
              placeholder="patient@email.com"
            />
          )}
        </FormField>
      </div>

      <FormField
        id={`${formId}-condition`}
        label="Condition"
        error={errors.condition?.message}
        hint="Pick an existing condition or type a new one."
        required
      >
        {(a11y) => (
          <>
            <Input
              {...a11y}
              {...register("condition")}
              list={conditionListId}
              placeholder="e.g. Hypertension"
              autoComplete="off"
            />
            <datalist id={conditionListId}>
              {filterOptions?.conditions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </>
        )}
      </FormField>

      <FormField
        id={`${formId}-doctor`}
        label="Assigned doctor"
        error={errors.doctor?.message}
        hint={lockedDoctor ? "Patients added here are assigned to this doctor." : undefined}
        required
      >
        {(a11y) =>
          lockedDoctor ? (
            <div
              {...a11y}
              className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700"
            >
              <Lock className="size-4 text-slate-400" aria-hidden />
              <span className="truncate font-medium">{lockedDoctor.name}</span>
              <span className="truncate text-slate-500">· {lockedDoctor.specialization}</span>
            </div>
          ) : (
            <Controller
              control={control}
              name="doctor"
              render={({ field }) => (
                <DoctorPicker
                  {...a11y}
                  value={selectedDoctor}
                  onChange={(doctor) => {
                    setSelectedDoctor(doctor);
                    field.onChange(doctor?._id ?? "");
                  }}
                  placeholder="Search by doctor name…"
                />
              )}
            />
          )
        }
      </FormField>
      {patient && selectedDoctor && patient.doctor && selectedDoctor._id !== patient.doctor._id && (
        <p className="-mt-2 text-xs text-amber-700" role="status">
          This patient will be reassigned from {patient.doctor.name} to {selectedDoctor.name}.
        </p>
      )}
    </form>
  );
}
