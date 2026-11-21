"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { PAGE_SIZE_OPTIONS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import type { PaginationMeta } from "@/types/api";

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  label?: string;
}

export function Pagination({
  meta,
  onPageChange,
  onLimitChange,
  label = "results",
}: PaginationProps) {
  const sizeId = useId();
  const { page, limit, total, totalPages } = meta;
  if (total === 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const lastPage = Math.max(totalPages, 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-slate-600" aria-live="polite">
        {page > lastPage ? (
          `No ${label} on this page`
        ) : (
          <>
            Showing <span className="font-medium text-slate-900">{formatNumber(from)}</span>–
            <span className="font-medium text-slate-900">{formatNumber(to)}</span> of{" "}
            <span className="font-medium text-slate-900">{formatNumber(total)}</span> {label}
          </>
        )}
      </p>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        {onLimitChange && (
          <div className="flex items-center gap-2">
            <label htmlFor={sizeId} className="text-sm whitespace-nowrap text-slate-600">
              Rows
            </label>
            <select
              id={sizeId}
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-sm focus:ring-2 focus:ring-teal-500/30 focus:outline-none"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center gap-1">
          <PageButton label="First page" disabled={page <= 1} onClick={() => onPageChange(1)}>
            <ChevronsLeft className="size-4" aria-hidden />
          </PageButton>
          <PageButton
            label="Previous page"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.min(page - 1, lastPage))}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </PageButton>
          <span className="px-2 text-sm whitespace-nowrap text-slate-600">
            Page {formatNumber(Math.min(page, lastPage))} of {formatNumber(lastPage)}
          </span>
          <PageButton
            label="Next page"
            disabled={page >= lastPage}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight className="size-4" aria-hidden />
          </PageButton>
          <PageButton
            label="Last page"
            disabled={page >= lastPage}
            onClick={() => onPageChange(lastPage)}
          >
            <ChevronsRight className="size-4" aria-hidden />
          </PageButton>
        </div>
      </div>
    </nav>
  );
}

function PageButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="outline"
      size="icon"
      className="size-8"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
