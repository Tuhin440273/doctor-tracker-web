"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { memo, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { SortOrder } from "@/types/api";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** When set, the header becomes a sort toggle for this API field. */
  sortField?: string;
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string;
  /** Card layout used below the `md` breakpoint. */
  renderMobileCard: (row: T) => ReactNode;
  caption: string;
  isLoading?: boolean;
  /** True while a new page/filter loads and previous rows are still shown. */
  isFetching?: boolean;
  emptyState?: ReactNode;
  sortBy?: string;
  sortOrder?: SortOrder;
  onSortChange?: (field: string, order: SortOrder) => void;
  skeletonRows?: number;
}

/**
 * Responsive table: a semantic <table> from md and up, stacked cards on phones.
 * Rows are memoised; pass stable `columns` (useMemo) so typing in filters does
 * not re-render every row.
 */
export function DataTable<T>({
  rows,
  columns,
  getRowId,
  renderMobileCard,
  caption,
  isLoading = false,
  isFetching = false,
  emptyState,
  sortBy,
  sortOrder,
  onSortChange,
  skeletonRows = 6,
}: DataTableProps<T>) {
  if (isLoading) return <TableSkeleton columns={columns.length} rows={skeletonRows} />;
  if (rows.length === 0) return <>{emptyState}</>;

  return (
    <div
      className={cn("transition-opacity", isFetching && "opacity-60")}
      aria-busy={isFetching || undefined}
    >
      {/* Desktop / tablet */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium tracking-wide text-slate-500 uppercase">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn("px-4 py-3 font-medium whitespace-nowrap", col.headerClassName)}
                  aria-sort={
                    col.sortField && col.sortField === sortBy
                      ? sortOrder === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  {col.sortField && onSortChange ? (
                    <SortButton
                      label={col.header}
                      active={col.sortField === sortBy}
                      order={sortOrder}
                      onClick={() =>
                        onSortChange(
                          col.sortField!,
                          col.sortField === sortBy && sortOrder === "asc" ? "desc" : "asc",
                        )
                      }
                    />
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <TableRow key={getRowId(row)} row={row} columns={columns} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <ul className="divide-y divide-slate-100 md:hidden" aria-label={caption}>
        {rows.map((row) => (
          <MobileCard key={getRowId(row)} row={row} render={renderMobileCard} />
        ))}
      </ul>
    </div>
  );
}

function SortButton({
  label,
  active,
  order,
  onClick,
}: {
  label: string;
  active: boolean;
  order?: SortOrder;
  onClick: () => void;
}) {
  const Icon = !active ? ArrowUpDown : order === "asc" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "-mx-1 inline-flex items-center gap-1 rounded px-1 uppercase hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none",
        active && "text-slate-900",
      )}
    >
      {label}
      <Icon className={cn("size-3.5", !active && "opacity-50")} aria-hidden />
      <span className="sr-only">
        {active ? `, sorted ${order === "asc" ? "ascending" : "descending"}` : ", sortable"}
      </span>
    </button>
  );
}

const TableRow = memo(function TableRow<T>({ row, columns }: { row: T; columns: Column<T>[] }) {
  return (
    <tr className="hover:bg-slate-50/70">
      {columns.map((col) => (
        <td key={col.key} className={cn("px-4 py-3 align-middle text-slate-700", col.className)}>
          {col.cell(row)}
        </td>
      ))}
    </tr>
  );
}) as <T>(props: { row: T; columns: Column<T>[] }) => ReactNode;

const MobileCard = memo(function MobileCard<T>({
  row,
  render,
}: {
  row: T;
  render: (row: T) => ReactNode;
}) {
  return <li className="px-4 py-4">{render(row)}</li>;
}) as <T>(props: { row: T; render: (row: T) => ReactNode }) => ReactNode;

function TableSkeleton({ columns, rows }: { columns: number; rows: number }) {
  return (
    <div role="status" aria-label="Loading records">
      <div className="hidden md:block">
        <div className="flex gap-4 border-b border-slate-200 bg-slate-50/80 px-4 py-3.5">
          {Array.from({ length: columns }, (_, i) => (
            <Skeleton key={i} className="h-3 flex-1" />
          ))}
        </div>
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center gap-4 border-b border-slate-100 px-4 py-4">
            {Array.from({ length: columns }, (_, c) => (
              <Skeleton key={c} className={cn("h-4 flex-1", c === 0 && "h-8")} />
            ))}
          </div>
        ))}
      </div>
      <div className="divide-y divide-slate-100 md:hidden">
        {Array.from({ length: Math.min(rows, 4) }, (_, r) => (
          <div key={r} className="space-y-2 px-4 py-4">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
