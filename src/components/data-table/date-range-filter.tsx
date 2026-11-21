"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";

interface DateRangeFilterProps {
  from?: string;
  to?: string;
  onChange: (range: { createdFrom?: string; createdTo?: string }) => void;
  label?: string;
}

/** Two native date inputs (YYYY-MM-DD), constrained so "from" cannot exceed "to". */
export function DateRangeFilter({ from, to, onChange, label = "Created" }: DateRangeFilterProps) {
  const fromId = useId();
  const toId = useId();
  return (
    <fieldset className="space-y-1 sm:col-span-2 lg:col-span-1">
      <legend className="text-xs font-medium text-slate-600">{label} date range</legend>
      <div className="flex items-center gap-2">
        <label htmlFor={fromId} className="sr-only">
          {label} from
        </label>
        <Input
          id={fromId}
          type="date"
          value={from ?? ""}
          max={to || undefined}
          onChange={(e) => onChange({ createdFrom: e.target.value || undefined, createdTo: to })}
          className="min-w-0 px-2"
        />
        <span className="text-slate-400" aria-hidden>
          –
        </span>
        <label htmlFor={toId} className="sr-only">
          {label} to
        </label>
        <Input
          id={toId}
          type="date"
          value={to ?? ""}
          min={from || undefined}
          onChange={(e) => onChange({ createdFrom: from, createdTo: e.target.value || undefined })}
          className="min-w-0 px-2"
        />
      </div>
    </fieldset>
  );
}
