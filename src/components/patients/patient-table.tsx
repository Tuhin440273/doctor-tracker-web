"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import type { Column } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GENDER_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { Patient } from "@/types/api";

interface PatientActions {
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

function RowActions({ patient, onEdit, onDelete }: PatientActions & { patient: Patient }) {
  return (
    <div className="flex flex-nowrap justify-end gap-1">
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Edit ${patient.name}`}
        title="Edit"
        onClick={() => onEdit(patient)}
      >
        <Pencil className="size-4" aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="text-red-600 hover:bg-red-50 hover:text-red-700"
        aria-label={`Delete ${patient.name}`}
        title="Delete"
        onClick={() => onDelete(patient)}
      >
        <Trash2 className="size-4" aria-hidden />
      </Button>
    </div>
  );
}

const genderLabel = (p: Patient) => (p.gender ? GENDER_LABELS[p.gender] : "—");

function DoctorLink({ patient }: { patient: Patient }) {
  if (!patient.doctor) return <span className="text-slate-400">Unassigned</span>;
  return (
    <Link
      href={`/doctors/${patient.doctor._id}`}
      className="font-medium text-slate-700 hover:text-teal-700 hover:underline focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none"
    >
      {patient.doctor.name}
    </Link>
  );
}

/** Stable column definitions (memoised on the callbacks) shared by both patient tables. */
export function usePatientColumns({
  onEdit,
  onDelete,
  showDoctor,
}: PatientActions & { showDoctor: boolean }) {
  return useMemo<Column<Patient>[]>(() => {
    const columns: Column<Patient>[] = [
      {
        key: "name",
        header: "Patient",
        sortField: "name",
        cell: (p) => (
          <div className="min-w-0">
            <p className="font-medium text-slate-900">{p.name}</p>
            <p className="truncate text-xs text-slate-500">{p.email ?? "No email"}</p>
          </div>
        ),
      },
      {
        key: "age",
        header: "Age",
        sortField: "age",
        cell: (p) => p.age,
        className: "tabular-nums",
      },
      {
        key: "gender",
        header: "Gender",
        cell: genderLabel,
        className: "hidden xl:table-cell",
        headerClassName: "hidden xl:table-cell",
      },
      {
        key: "condition",
        header: "Condition",
        sortField: "condition",
        cell: (p) => <Badge tone="violet">{p.condition}</Badge>,
      },
    ];
    if (showDoctor) {
      columns.push({
        key: "doctor",
        header: "Assigned doctor",
        cell: (p) => <DoctorLink patient={p} />,
      });
    }
    columns.push(
      {
        key: "phone",
        header: "Phone",
        cell: (p) => <span className="whitespace-nowrap">{p.phone}</span>,
        className: "hidden 2xl:table-cell",
        headerClassName: "hidden 2xl:table-cell",
      },
      {
        key: "createdAt",
        header: "Registered",
        sortField: "createdAt",
        cell: (p) => (
          <span className="whitespace-nowrap text-slate-500">{formatDate(p.createdAt)}</span>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        headerClassName: "text-right sr-only",
        cell: (p) => <RowActions patient={p} onEdit={onEdit} onDelete={onDelete} />,
      },
    );
    return columns;
  }, [onEdit, onDelete, showDoctor]);
}

export function PatientMobileCard({
  patient,
  onEdit,
  onDelete,
  showDoctor,
}: PatientActions & { patient: Patient; showDoctor: boolean }) {
  return (
    <div className="flex gap-3">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-medium text-slate-900">{patient.name}</p>
        <p className="text-sm text-slate-600">
          {patient.age} yrs · {genderLabel(patient)}
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <Badge tone="violet">{patient.condition}</Badge>
          {showDoctor && (
            <span className="text-sm">
              <DoctorLink patient={patient} />
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500">
          {patient.phone} · Registered {formatDate(patient.createdAt)}
        </p>
      </div>
      <RowActions patient={patient} onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}
