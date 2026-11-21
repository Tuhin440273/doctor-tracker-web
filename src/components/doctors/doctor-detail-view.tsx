"use client";

import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Mail,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useId, useMemo, useState, type ReactNode } from "react";
import { DateRangeFilter } from "@/components/data-table/date-range-filter";
import { FilterField, FilterPanel } from "@/components/data-table/filter-panel";
import { SearchInput } from "@/components/data-table/search-input";
import { PatientFormDialog } from "@/components/patients/patient-form-dialog";
import { PatientListSection } from "@/components/patients/patient-list-section";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useDoctor, useDoctorPatients } from "@/hooks/api/use-doctors";
import { usePatientFilters } from "@/hooks/api/use-patients";
import { useListParams, type ListParamsSchema } from "@/hooks/use-list-params";
import { ApiError, getErrorMessage } from "@/lib/api-client";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatDate, formatNumber } from "@/lib/format";
import type { PatientListParams, PatientSortField, SortOrder } from "@/types/api";
import { DeleteDoctorDialog } from "./delete-doctor-dialog";
import { DoctorFormDialog } from "./doctor-form-dialog";

const PARAMS = {
  page: { type: "number", default: 1 },
  limit: { type: "number", default: DEFAULT_PAGE_SIZE },
  search: { type: "string" },
  condition: { type: "string" },
  createdFrom: { type: "string" },
  createdTo: { type: "string" },
  sortBy: { type: "string", default: "createdAt" },
  sortOrder: { type: "string", default: "desc" },
} satisfies ListParamsSchema;

const isValidId = (id: string) => /^[a-f\d]{24}$/i.test(id);

export function DoctorDetailView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const validId = isValidId(id);
  const doctorQuery = useDoctor(validId ? id : undefined);
  const doctor = doctorQuery.data;

  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [addingPatient, setAddingPatient] = useState(false);

  const backLink = (
    <Link
      href="/doctors"
      className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-600 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none"
    >
      <ArrowLeft className="size-4" aria-hidden />
      All doctors
    </Link>
  );

  if (!validId || (doctorQuery.error instanceof ApiError && doctorQuery.error.isNotFound)) {
    return (
      <>
        {backLink}
        <Card>
          <EmptyState
            title="Doctor not found"
            description="This doctor may have been deleted or the link is incorrect."
            action={
              <Button variant="outline" onClick={() => router.push("/doctors")}>
                Back to doctors
              </Button>
            }
          />
        </Card>
      </>
    );
  }

  if (doctorQuery.isError) {
    return (
      <>
        {backLink}
        <Card>
          <ErrorState
            message={getErrorMessage(doctorQuery.error)}
            onRetry={() => doctorQuery.refetch()}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      {backLink}

      {/* Profile */}
      <Card className="p-5 sm:p-6">
        {!doctor ? (
          <ProfileSkeleton />
        ) : (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 gap-4">
              <Avatar name={doctor.name} className="size-14 text-base" />
              <div className="min-w-0">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  {doctor.name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge tone="teal">{doctor.specialization}</Badge>
                  <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                    <Building2 className="size-4 text-slate-400" aria-hidden />
                    {doctor.hospital}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil className="size-4" aria-hidden />
                Edit
              </Button>
              <Button
                variant="outline"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => setDeleting(true)}
              >
                <Trash2 className="size-4" aria-hidden />
                Delete
              </Button>
            </div>
          </div>
        )}

        {doctor && (
          <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <InfoItem icon={Mail} label="Email">
              <a
                href={`mailto:${doctor.email}`}
                title={doctor.email}
                className="block truncate text-teal-700 hover:underline"
              >
                {doctor.email}
              </a>
            </InfoItem>
            <InfoItem icon={Phone} label="Phone">
              <a
                href={`tel:${doctor.phone.replace(/[^\d+]/g, "")}`}
                className="text-teal-700 hover:underline"
              >
                {doctor.phone}
              </a>
            </InfoItem>
            <InfoItem icon={Users} label="Assigned patients">
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatNumber(doctor.patientCount)}
              </span>
            </InfoItem>
            <InfoItem icon={CalendarDays} label="Joined">
              {formatDate(doctor.createdAt)}
            </InfoItem>
          </dl>
        )}
      </Card>

      {/* Assigned patients */}
      <DoctorPatients doctorId={id} onAddPatient={() => setAddingPatient(true)} />

      {doctor && (
        <>
          <DoctorFormDialog open={editing} onClose={() => setEditing(false)} doctor={doctor} />
          <DeleteDoctorDialog
            doctor={deleting ? doctor : null}
            onClose={() => setDeleting(false)}
            onDeleted={() => router.replace("/doctors")}
            showPatientsLink={false}
          />
          <PatientFormDialog
            open={addingPatient}
            onClose={() => setAddingPatient(false)}
            lockedDoctor={doctor}
          />
        </>
      )}
    </>
  );
}

function DoctorPatients({
  doctorId,
  onAddPatient,
}: {
  doctorId: string;
  onAddPatient: () => void;
}) {
  const { params, setParams, resetParams } = useListParams(PARAMS);
  const conditionId = useId();
  const { data: filterOptions } = usePatientFilters();

  const query = useMemo<PatientListParams>(
    () => ({
      page: params.page,
      limit: params.limit,
      search: params.search,
      condition: params.condition,
      createdFrom: params.createdFrom,
      createdTo: params.createdTo,
      sortBy: params.sortBy as PatientSortField,
      sortOrder: params.sortOrder as SortOrder,
    }),
    [params],
  );
  const patients = useDoctorPatients(doctorId, query);

  const activeFilters = [params.condition, params.createdFrom || params.createdTo].filter(
    Boolean,
  ).length;
  const hasQuery = activeFilters > 0 || Boolean(params.search);
  const clearFilters = () => resetParams(["limit"]);

  return (
    <Card className="overflow-visible">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Assigned patients</h2>
          <p className="text-sm text-slate-500">
            {patients.data
              ? `${formatNumber(patients.data.meta.total)} ${hasQuery ? "matching" : "total"}`
              : "Loading…"}
          </p>
        </div>
        <Button onClick={onAddPatient}>
          <Plus className="size-4" aria-hidden />
          Add patient
        </Button>
      </div>

      <FilterPanel
        activeCount={activeFilters + (params.search ? 1 : 0)}
        onReset={clearFilters}
        search={
          <SearchInput
            value={params.search ?? ""}
            onChange={(search) => setParams({ search })}
            placeholder="Search this doctor's patients…"
            label="Search assigned patients"
          />
        }
      >
        <FilterField label="Condition" htmlFor={conditionId}>
          <Select
            id={conditionId}
            value={params.condition ?? ""}
            onChange={(e) => setParams({ condition: e.target.value })}
          >
            <option value="">All conditions</option>
            {filterOptions?.conditions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </FilterField>
        <DateRangeFilter
          label="Registered"
          from={params.createdFrom}
          to={params.createdTo}
          onChange={(range) => setParams(range)}
        />
      </FilterPanel>

      <PatientListSection
        query={patients}
        page={params.page ?? 1}
        sortBy={params.sortBy}
        sortOrder={params.sortOrder}
        hasQuery={hasQuery}
        showDoctor={false}
        onParamsChange={setParams}
        onClearFilters={clearFilters}
        emptyDescription="This doctor has no assigned patients yet."
        emptyAction={<Button onClick={onAddPatient}>Add patient</Button>}
      />
    </Card>
  );
}

function InfoItem({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Mail;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</dt>
        <dd className="mt-0.5 text-sm text-slate-700">{children}</dd>
      </div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="flex gap-4" role="status" aria-label="Loading doctor">
      <Skeleton className="size-14 rounded-full" />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-5 w-72" />
      </div>
    </div>
  );
}
