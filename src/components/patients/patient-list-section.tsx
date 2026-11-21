"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { Pagination } from "@/components/data-table/pagination";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { getErrorMessage } from "@/lib/api-client";
import type { Paginated, Patient, SortOrder } from "@/types/api";
import { Users } from "lucide-react";
import { DeletePatientDialog } from "./delete-patient-dialog";
import { PatientFormDialog } from "./patient-form-dialog";
import { PatientMobileCard, usePatientColumns } from "./patient-table";

interface PatientListSectionProps {
  query: {
    data?: Paginated<Patient>;
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
  };
  page: number;
  sortBy?: string;
  sortOrder?: string;
  hasQuery: boolean;
  showDoctor: boolean;
  onParamsChange: (patch: Record<string, string | number | undefined>) => void;
  onClearFilters: () => void;
  emptyAction?: ReactNode;
  emptyDescription?: string;
}

/** Table + pagination + edit/delete dialogs shared by /patients and /doctors/[id]. */
export function PatientListSection({
  query,
  page,
  sortBy,
  sortOrder,
  hasQuery,
  showDoctor,
  onParamsChange,
  onClearFilters,
  emptyAction,
  emptyDescription = "Patients will appear here once they are registered.",
}: PatientListSectionProps) {
  const [editing, setEditing] = useState<Patient | null>(null);
  const [toDelete, setToDelete] = useState<Patient | null>(null);

  const onEdit = useCallback((p: Patient) => setEditing(p), []);
  const onDelete = useCallback((p: Patient) => setToDelete(p), []);
  const columns = usePatientColumns({ onEdit, onDelete, showDoctor });
  const renderCard = useCallback(
    (p: Patient) => (
      <PatientMobileCard patient={p} onEdit={onEdit} onDelete={onDelete} showDoctor={showDoctor} />
    ),
    [onEdit, onDelete, showDoctor],
  );

  const { data, isLoading, isFetching, isError, error, refetch } = query;

  const totalPages = data?.meta.totalPages ?? 0;
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) onParamsChange({ page: totalPages });
  }, [totalPages, page, onParamsChange]);

  return (
    <>
      {isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <DataTable
          caption="Patients"
          rows={data?.data ?? []}
          columns={columns}
          getRowId={(p) => p._id}
          renderMobileCard={renderCard}
          isLoading={isLoading}
          isFetching={isFetching && !isLoading}
          sortBy={sortBy}
          sortOrder={sortOrder as SortOrder}
          onSortChange={(field, order) => onParamsChange({ sortBy: field, sortOrder: order })}
          emptyState={
            hasQuery ? (
              <EmptyState
                title="No patients match your filters"
                description="Try a different search term or clear the filters."
                action={
                  <Button variant="outline" onClick={onClearFilters}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={Users}
                title="No patients yet"
                description={emptyDescription}
                action={emptyAction}
              />
            )
          }
        />
      )}

      {data && (
        <Pagination
          meta={data.meta}
          label="patients"
          onPageChange={(p) => onParamsChange({ page: p })}
          onLimitChange={(limit) => onParamsChange({ limit })}
        />
      )}

      <PatientFormDialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        patient={editing}
      />
      <DeletePatientDialog patient={toDelete} onClose={() => setToDelete(null)} />
    </>
  );
}
