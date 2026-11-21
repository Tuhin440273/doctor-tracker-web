"use client";

import { Eye, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import type { Column } from "@/components/data-table/data-table";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, pluralize } from "@/lib/format";
import type { Doctor } from "@/types/api";

interface DoctorActions {
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

const linkClass =
  "rounded focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none";

function RowActions({ doctor, onEdit, onDelete }: DoctorActions & { doctor: Doctor }) {
  return (
    <div className="flex flex-nowrap justify-end gap-1">
      <Link
        href={`/doctors/${doctor._id}`}
        className="inline-flex size-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none"
        aria-label={`View ${doctor.name}`}
        title="View details"
      >
        <Eye className="size-4" aria-hidden />
      </Link>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Edit ${doctor.name}`}
        title="Edit"
        onClick={() => onEdit(doctor)}
      >
        <Pencil className="size-4" aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="text-red-600 hover:bg-red-50 hover:text-red-700"
        aria-label={`Delete ${doctor.name}`}
        title="Delete"
        onClick={() => onDelete(doctor)}
      >
        <Trash2 className="size-4" aria-hidden />
      </Button>
    </div>
  );
}

function PatientCountLink({ doctor }: { doctor: Doctor }) {
  return (
    <Link
      href={`/doctors/${doctor._id}`}
      className={`${linkClass} inline-flex items-center gap-1 font-medium text-teal-700 tabular-nums hover:underline`}
    >
      {pluralize(doctor.patientCount, "patient")}
    </Link>
  );
}

export function useDoctorColumns({ onEdit, onDelete }: DoctorActions) {
  return useMemo<Column<Doctor>[]>(
    () => [
      {
        key: "name",
        header: "Doctor",
        sortField: "name",
        cell: (d) => (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={d.name} />
            <div className="min-w-0">
              <Link
                href={`/doctors/${d._id}`}
                className={`${linkClass} block truncate font-medium text-slate-900 hover:text-teal-700`}
              >
                {d.name}
              </Link>
              <p className="truncate text-xs text-slate-500">{d.email}</p>
            </div>
          </div>
        ),
      },
      {
        key: "specialization",
        header: "Specialization",
        sortField: "specialization",
        cell: (d) => <Badge tone="teal">{d.specialization}</Badge>,
      },
      {
        key: "hospital",
        header: "Hospital",
        sortField: "hospital",
        cell: (d) => d.hospital,
        className: "min-w-40",
      },
      {
        key: "phone",
        header: "Phone",
        cell: (d) => <span className="whitespace-nowrap">{d.phone}</span>,
        // Secondary on desktop (still on mobile cards + detail page) so actions stay in view.
        className: "hidden 2xl:table-cell",
        headerClassName: "hidden 2xl:table-cell",
      },
      {
        key: "patients",
        header: "Patients",
        cell: (d) => <PatientCountLink doctor={d} />,
        className: "whitespace-nowrap",
      },
      {
        key: "createdAt",
        header: "Joined",
        sortField: "createdAt",
        cell: (d) => (
          <span className="whitespace-nowrap text-slate-500">{formatDate(d.createdAt)}</span>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        headerClassName: "text-right sr-only",
        cell: (d) => <RowActions doctor={d} onEdit={onEdit} onDelete={onDelete} />,
      },
    ],
    [onEdit, onDelete],
  );
}

export function DoctorMobileCard({ doctor, onEdit, onDelete }: DoctorActions & { doctor: Doctor }) {
  return (
    <div className="flex gap-3">
      <Avatar name={doctor.name} />
      <div className="min-w-0 flex-1 space-y-1">
        <Link
          href={`/doctors/${doctor._id}`}
          className={`${linkClass} block truncate font-medium text-slate-900`}
        >
          {doctor.name}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="teal">{doctor.specialization}</Badge>
          <PatientCountLink doctor={doctor} />
        </div>
        <p className="truncate text-sm text-slate-600">{doctor.hospital}</p>
        <p className="truncate text-xs text-slate-500">
          {doctor.phone} · {doctor.email}
        </p>
      </div>
      <div className="-mr-2 flex flex-col">
        <RowActions doctor={doctor} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </div>
  );
}
