"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useCreateDoctor, useUpdateDoctor } from "@/hooks/api/use-doctors";
import { ApiError, getErrorMessage } from "@/lib/api-client";
import { SPECIALIZATIONS } from "@/lib/constants";
import { applyServerFieldErrors } from "@/lib/form-errors";
import { doctorSchema, type DoctorFormValues, type DoctorInput } from "@/lib/validations/doctor";
import type { Doctor } from "@/types/api";

const FIELDS = ["name", "specialization", "hospital", "phone", "email"] as const;

interface DoctorFormDialogProps {
  open: boolean;
  onClose: () => void;
  /** Present → edit mode. */
  doctor?: Doctor | null;
}

export function DoctorFormDialog({ open, onClose, doctor }: DoctorFormDialogProps) {
  const formId = useId();
  const create = useCreateDoctor();
  const update = useUpdateDoctor();
  const isEdit = Boolean(doctor);
  const pending = create.isPending || update.isPending;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      busy={pending}
      title={isEdit ? "Edit doctor" : "Add doctor"}
      description={isEdit ? `Update ${doctor!.name}'s details.` : "Register a new doctor."}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={pending}>
            {isEdit ? "Save changes" : "Add doctor"}
          </Button>
        </>
      }
    >
      {/* Mounted only while open → fresh default values on every open. */}
      <DoctorForm
        formId={formId}
        doctor={doctor}
        onSubmit={async (values) => {
          if (doctor) {
            await update.mutateAsync({ id: doctor._id, input: values });
            toast.success("Doctor updated");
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

interface DoctorFormProps {
  formId: string;
  doctor?: Doctor | null;
  onSubmit: (values: DoctorInput) => Promise<void>;
}

/** Reusable doctor form (create + edit). Errors from the API land on their fields. */
export function DoctorForm({ formId, doctor, onSubmit }: DoctorFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DoctorFormValues, unknown, DoctorInput>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: doctor?.name ?? "",
      specialization: (doctor?.specialization as DoctorFormValues["specialization"]) ?? undefined,
      hospital: doctor?.hospital ?? "",
      phone: doctor?.phone ?? "",
      email: doctor?.email ?? "",
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      const mapped = applyServerFieldErrors(error, setError, FIELDS, {
        email: "A doctor with this email already exists.",
      });
      if (!mapped && error instanceof ApiError && error.isConflict) {
        setError(
          "email",
          { type: "server", message: "A doctor with this email already exists." },
          { shouldFocus: true },
        );
        return;
      }
      if (!mapped) setError("root.server", { message: getErrorMessage(error) });
    }
  });

  return (
    <form id={formId} onSubmit={submit} noValidate className="space-y-4">
      {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}

      <FormField id={`${formId}-name`} label="Full name" error={errors.name?.message} required>
        {(a11y) => (
          <Input
            {...a11y}
            {...register("name")}
            placeholder="Dr. Jane Smith"
            autoComplete="off"
            autoFocus
          />
        )}
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id={`${formId}-specialization`}
          label="Specialization"
          error={errors.specialization?.message}
          required
        >
          {(a11y) => (
            <Select
              {...a11y}
              {...register("specialization")}
              defaultValue={doctor?.specialization ?? ""}
            >
              <option value="" disabled>
                Select…
              </option>
              {SPECIALIZATIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField
          id={`${formId}-hospital`}
          label="Hospital"
          error={errors.hospital?.message}
          required
        >
          {(a11y) => (
            <Input {...a11y} {...register("hospital")} placeholder="City General Hospital" />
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

        <FormField id={`${formId}-email`} label="Email" error={errors.email?.message} required>
          {(a11y) => (
            <Input
              {...a11y}
              {...register("email")}
              type="email"
              inputMode="email"
              placeholder="doctor@hospital.com"
            />
          )}
        </FormField>
      </div>
    </form>
  );
}
