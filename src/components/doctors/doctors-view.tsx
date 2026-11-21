"use client";

import { Plus, Stethoscope } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { DateRangeFilter } from "@/components/data-table/date-range-filter";
import { FilterField, FilterPanel } from "@/components/data-table/filter-panel";
import { Pagination } from "@/components/data-table/pagination";
import { SearchInput } from "@/components/data-table/search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useDoctorFilters, useDoctors } from "@/hooks/api/use-doctors";
import { useListParams, type ListParamsSchema } from "@/hooks/use-list-params";
import { getErrorMessage } from "@/lib/api-client";
import { DEFAULT_PAGE_SIZE, SPECIALIZATIONS } from "@/lib/constants";
import { pluralize } from "@/lib/format";
import type { Doctor, DoctorListParams, DoctorSortField, SortOrder } from "@/types/api";
import { DeleteDoctorDialog } from "./delete-doctor-dialog";
import { DoctorFormDialog } from "./doctor-form-dialog";
import { DoctorMobileCard, useDoctorColumns } from "./doctor-table";

const PARAMS = {
  page: { type: "number", default: 1 },
  limit: { type: "number", default: DEFAULT_PAGE_SIZE },
  search: { type: "string" },
  specialization: { type: "string" },
  hospital: { type: "string" },
  createdFrom: { type: "string" },
  createdTo: { type: "string" },
  sortBy: { type: "string", default: "createdAt" },
  sortOrder: { type: "string", default: "desc" },
} satisfies ListParamsSchema;

type FormState = { mode: "create" } | { mode: "edit"; doctor: Doctor } | null;

export function DoctorsView() {
  const { params, setParams, resetParams } = useListParams(PARAMS);
  const specializationId = useId();
  const hospitalId = useId();

  const query = useMemo<DoctorListParams>(
    () => ({
      page: params.page,
      limit: params.limit,
      search: params.search,
      specialization: params.specialization,
      hospital: params.hospital,
      createdFrom: params.createdFrom,
      createdTo: params.createdTo,
      sortBy: params.sortBy as DoctorSortField,
      sortOrder: params.sortOrder as SortOrder,
    }),
    [params],
  );

  const { data, isLoading, isFetching, isError, error, refetch } = useDoctors(query);
  const { data: filterOptions } = useDoctorFilters();

  const [form, setForm] = useState<FormState>(null);
  const [toDelete, setToDelete] = useState<Doctor | null>(null);

  const onEdit = useCallback((doctor: Doctor) => setForm({ mode: "edit", doctor }), []);
  const onDelete = useCallback((doctor: Doctor) => setToDelete(doctor), []);
  const columns = useDoctorColumns({ onEdit, onDelete });
  const renderCard = useCallback(
    (doctor: Doctor) => <DoctorMobileCard doctor={doctor} onEdit={onEdit} onDelete={onDelete} />,
    [onEdit, onDelete],
  );

  // If a deletion empties the last page, step back to the new last page.
  const totalPages = data?.meta.totalPages ?? 0;
  useEffect(() => {
    if (totalPages > 0 && (params.page ?? 1) > totalPages) setParams({ page: totalPages });
  }, [totalPages, params.page, setParams]);

  const activeFilters = [
    params.specialization,
    params.hospital,
    params.createdFrom || params.createdTo,
  ].filter(Boolean).length;
  const hasQuery = activeFilters > 0 || Boolean(params.search);

  return (
    <>
      <PageHeader
        title="Doctors"
        description={
          data
            ? `${pluralize(data.meta.total, "doctor")} ${hasQuery ? (data.meta.total === 1 ? "matches your filters" : "match your filters") : "registered"}`
            : "Manage registered doctors."
        }
        actions={
          <Button onClick={() => setForm({ mode: "create" })}>
            <Plus className="size-4" aria-hidden />
            Add doctor
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <FilterPanel
          activeCount={activeFilters + (params.search ? 1 : 0)}
          onReset={() => resetParams(["limit"])}
          search={
            <SearchInput
              value={params.search ?? ""}
              onChange={(search) => setParams({ search })}
              placeholder="Search name, email, hospital, phone…"
              label="Search doctors"
            />
          }
        >
          <FilterField label="Specialization" htmlFor={specializationId}>
            <Select
              id={specializationId}
              value={params.specialization ?? ""}
              onChange={(e) => setParams({ specialization: e.target.value })}
            >
              <option value="">All specializations</option>
              {(filterOptions?.specializations ?? SPECIALIZATIONS).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Hospital" htmlFor={hospitalId}>
            <Select
              id={hospitalId}
              value={params.hospital ?? ""}
              onChange={(e) => setParams({ hospital: e.target.value })}
            >
              <option value="">All hospitals</option>
              {filterOptions?.hospitals.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </Select>
          </FilterField>
          <DateRangeFilter
            label="Joined"
            from={params.createdFrom}
            to={params.createdTo}
            onChange={(range) => setParams(range)}
          />
        </FilterPanel>

        {isError ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
        ) : (
          <DataTable
            caption="Doctors"
            rows={data?.data ?? []}
            columns={columns}
            getRowId={(d) => d._id}
            renderMobileCard={renderCard}
            isLoading={isLoading}
            isFetching={isFetching && !isLoading}
            sortBy={params.sortBy}
            sortOrder={params.sortOrder as SortOrder}
            onSortChange={(sortBy, sortOrder) => setParams({ sortBy, sortOrder })}
            emptyState={
              hasQuery ? (
                <EmptyState
                  title="No doctors match your filters"
                  description="Try a different search term or clear the filters."
                  action={
                    <Button variant="outline" onClick={() => resetParams(["limit"])}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={Stethoscope}
                  title="No doctors yet"
                  description="Add your first doctor to start tracking patients."
                  action={<Button onClick={() => setForm({ mode: "create" })}>Add doctor</Button>}
                />
              )
            }
          />
        )}

        {data && (
          <Pagination
            meta={data.meta}
            label="doctors"
            onPageChange={(page) => setParams({ page })}
            onLimitChange={(limit) => setParams({ limit })}
          />
        )}
      </Card>

      <DoctorFormDialog
        open={form !== null}
        onClose={() => setForm(null)}
        doctor={form?.mode === "edit" ? form.doctor : null}
      />
      <DeleteDoctorDialog doctor={toDelete} onClose={() => setToDelete(null)} />
    </>
  );
}
