"use client";

import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDeletePatient } from "@/hooks/api/use-patients";
import { getErrorMessage } from "@/lib/api-client";
import type { Patient } from "@/types/api";

export function DeletePatientDialog({
  patient,
  onClose,
}: {
  patient: Patient | null;
  onClose: () => void;
}) {
  const remove = useDeletePatient();
  const close = () => {
    remove.reset();
    onClose();
  };

  return (
    <ConfirmDialog
      open={Boolean(patient)}
      onClose={close}
      title="Delete patient?"
      description={
        patient && (
          <>
            <span className="font-medium text-slate-900">{patient.name}</span>
            {patient.doctor && (
              <> will be removed from {patient.doctor.name}&apos;s patient list and</>
            )}{" "}
            permanently deleted. This cannot be undone.
          </>
        )
      }
      confirmLabel="Delete patient"
      loading={remove.isPending}
      error={remove.error ? getErrorMessage(remove.error) : undefined}
      onConfirm={() => {
        if (!patient) return;
        remove.mutate(patient._id, {
          onSuccess: () => {
            toast.success(`${patient.name} deleted`);
            remove.reset();
            onClose();
          },
        });
      }}
    />
  );
}
