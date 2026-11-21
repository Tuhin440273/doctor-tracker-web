"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FilterPanelProps {
  search: ReactNode;
  children: ReactNode;
  activeCount: number;
  onReset: () => void;
}

/**
 * Search is always visible; the remaining filters are always shown from `md` up
 * and collapse behind a "Filters" toggle on phones.
 */
export function FilterPanel({ search, children, activeCount, onReset }: FilterPanelProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="space-y-3 border-b border-slate-200 p-4">
      <div className="flex gap-2">
        <div className="min-w-0 flex-1">{search}</div>
        <Button
          variant="outline"
          className="md:hidden"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-teal-600 px-1.5 text-xs text-white">
              {activeCount}
            </span>
          )}
        </Button>
        {activeCount > 0 && (
          <Button variant="ghost" className="hidden md:inline-flex" onClick={onReset}>
            <RotateCcw className="size-4" aria-hidden />
            Reset
          </Button>
        )}
      </div>
      <div
        id={panelId}
        className={cn(
          "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4",
          !open && "hidden md:grid",
        )}
      >
        {children}
        {activeCount > 0 && (
          <Button variant="ghost" className="md:hidden" onClick={onReset}>
            <RotateCcw className="size-4" aria-hidden />
            Reset filters
          </Button>
        )}
      </div>
    </div>
  );
}

/** Small labelled wrapper for a filter control. */
export function FilterField({
  label,
  htmlFor,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1", className)}>
      <label htmlFor={htmlFor} className="block text-xs font-medium text-slate-600">
        {label}
      </label>
      {children}
    </div>
  );
}
