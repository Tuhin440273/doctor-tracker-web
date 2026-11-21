"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDeleteDoctor } from "@/hooks/api/use-doctors";
import { ApiError, getErrorMessage } from "@/lib/api-client";
import type { Doctor } from "@/types/api";

interface DeleteDoctorDialogProps {
  doctor: Doctor | null;
  onClose: () => void;
  onDeleted?: () => void;
  /** Hide the "View patients" link when already on the doctor's page. */
  showPatientsLink?: boolean;
}

export function DeleteDoctorDialog({
  doctor,
  onClose,
  onDeleted,
  showPatientsLink = true,
}: DeleteDoctorDialogProps) {
  const remove = useDeleteDoctor();

  const close = () => {
    remove.reset();
    onClose();
  };

  const conflict = remove.error instanceof ApiError && remove.error.isConflict;

  return (
    <ConfirmDialog
      open={Boolean(doctor)}
      onClose={close}
      title="Delete doctor?"
      description={
        doctor && (
          <>
            <span className="font-medium text-slate-900">{doctor.name}</span> will be permanently
            removed. This cannot be undone.
          </>
        )
      }
      confirmLabel="Delete doctor"
      loading={remove.isPending}
      error={remove.error ? getErrorMessage(remove.error) : undefined}
      errorAction={
        conflict && doctor && showPatientsLink ? (
          <Link
            href={`/doctors/${doctor._id}`}
            className="font-medium underline underline-offset-2 hover:text-red-900"
          >
            View assigned patients
          </Link>
        ) : undefined
      }
      onConfirm={() => {
        if (!doctor) return;
        remove.mutate(doctor._id, {
          onSuccess: () => {
            toast.success(`${doctor.name} deleted`);
            remove.reset();
            onClose();
            onDeleted?.();
          },
        });
      }}
    />
  );
}
