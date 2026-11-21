"use client";

import { Plus } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { DateRangeFilter } from "@/components/data-table/date-range-filter";
import { FilterField, FilterPanel } from "@/components/data-table/filter-panel";
import { SearchInput } from "@/components/data-table/search-input";
import { DoctorPicker } from "@/components/doctors/doctor-picker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { useDoctor } from "@/hooks/api/use-doctors";
import { usePatientFilters, usePatients } from "@/hooks/api/use-patients";
import { useListParams, type ListParamsSchema } from "@/hooks/use-list-params";
import { DEFAULT_PAGE_SIZE, GENDER_LABELS, GENDERS } from "@/lib/constants";
import { pluralize } from "@/lib/format";
import type {
  DoctorSummary,
  Gender,
  PatientListParams,
  PatientSortField,
  SortOrder,
} from "@/types/api";
import { AgeRangeFilter } from "./age-range-filter";
import { PatientFormDialog } from "./patient-form-dialog";
import { PatientListSection } from "./patient-list-section";

const PARAMS = {
  page: { type: "number", default: 1 },
  limit: { type: "number", default: DEFAULT_PAGE_SIZE },
  search: { type: "string" },
  condition: { type: "string" },
  doctor: { type: "string" },
  gender: { type: "string" },
  minAge: { type: "number" },
  maxAge: { type: "number" },
  createdFrom: { type: "string" },
  createdTo: { type: "string" },
  sortBy: { type: "string", default: "createdAt" },
  sortOrder: { type: "string", default: "desc" },
} satisfies ListParamsSchema;

export function PatientsView() {
  const { params, setParams, resetParams } = useListParams(PARAMS);
  const conditionId = useId();
  const doctorId = useId();
  const genderId = useId();
  const [creating, setCreating] = useState(false);

  const query = useMemo<PatientListParams>(
    () => ({
      page: params.page,
      limit: params.limit,
      search: params.search,
      condition: params.condition,
      doctor: params.doctor,
      gender: params.gender as Gender | undefined,
      minAge: params.minAge,
      maxAge: params.maxAge,
      createdFrom: params.createdFrom,
      createdTo: params.createdTo,
      sortBy: params.sortBy as PatientSortField,
      sortOrder: params.sortOrder as SortOrder,
    }),
    [params],
  );

  const patients = usePatients(query);
  const { data: filterOptions } = usePatientFilters();
  // Resolve the doctor filter's name from the id kept in the URL.
  const { data: filterDoctor } = useDoctor(params.doctor);
  const selectedDoctor: DoctorSummary | null = params.doctor
    ? (filterDoctor ?? { _id: params.doctor, name: "Loading…", specialization: "", hospital: "" })
    : null;

  const activeFilters = [
    params.condition,
    params.doctor,
    params.gender,
    params.minAge !== undefined || params.maxAge !== undefined,
    params.createdFrom || params.createdTo,
  ].filter(Boolean).length;
  const hasQuery = activeFilters > 0 || Boolean(params.search);
  const clearFilters = () => resetParams(["limit"]);

  return (
    <>
      <PageHeader
        title="Patients"
        description={
          patients.data
            ? `${pluralize(patients.data.meta.total, "patient")} ${hasQuery ? (patients.data.meta.total === 1 ? "matches your filters" : "match your filters") : "registered"}`
            : "Manage patient records."
        }
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden />
            Add patient
          </Button>
        }
      />

      <Card className="overflow-visible">
        <FilterPanel
          activeCount={activeFilters + (params.search ? 1 : 0)}
          onReset={clearFilters}
          search={
            <SearchInput
              value={params.search ?? ""}
              onChange={(search) => setParams({ search })}
              placeholder="Search name, phone, email, condition…"
              label="Search patients"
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
          <FilterField label="Assigned doctor" htmlFor={doctorId}>
            <DoctorPicker
              id={doctorId}
              value={selectedDoctor}
              onChange={(doctor) => setParams({ doctor: doctor?._id })}
              placeholder="All doctors"
              allowClear
            />
          </FilterField>
          <FilterField label="Gender" htmlFor={genderId}>
            <Select
              id={genderId}
              value={params.gender ?? ""}
              onChange={(e) => setParams({ gender: e.target.value })}
            >
              <option value="">All genders</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {GENDER_LABELS[g]}
                </option>
              ))}
            </Select>
          </FilterField>
          <AgeRangeFilter
            min={params.minAge}
            max={params.maxAge}
            onChange={(range) => setParams(range)}
          />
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
          showDoctor
          onParamsChange={setParams}
          onClearFilters={clearFilters}
          emptyAction={<Button onClick={() => setCreating(true)}>Add patient</Button>}
        />
      </Card>

      <PatientFormDialog open={creating} onClose={() => setCreating(false)} />
    </>
  );
}
