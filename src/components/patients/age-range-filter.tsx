"use client";

import { useEffect, useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

interface AgeRangeFilterProps {
  min?: number;
  max?: number;
  onChange: (range: { minAge?: number; maxAge?: number }) => void;
}

const parse = (value: string) => {
  if (value.trim() === "") return undefined;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= 130 ? n : undefined;
};

/** Debounced min/max age inputs; an inverted range is ignored until fixed. */
export function AgeRangeFilter({ min, max, onChange }: AgeRangeFilterProps) {
  const minId = useId();
  const maxId = useId();
  const [range, setRange] = useState({ min: min?.toString() ?? "", max: max?.toString() ?? "" });
  const debounced = useDebouncedValue(range, 400);

  // Sync from the URL (e.g. "Reset filters").
  const external = `${min ?? ""}|${max ?? ""}`;
  const [prevExternal, setPrevExternal] = useState(external);
  if (external !== prevExternal) {
    setPrevExternal(external);
    setRange({ min: min?.toString() ?? "", max: max?.toString() ?? "" });
  }

  const minAge = parse(debounced.min);
  const maxAge = parse(debounced.max);
  const invalid = minAge !== undefined && maxAge !== undefined && minAge > maxAge;

  useEffect(() => {
    if (invalid) return;
    if (minAge !== min || maxAge !== max) onChange({ minAge, maxAge });
    // Only push when the debounced input changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minAge, maxAge, invalid]);

  return (
    <fieldset className="space-y-1">
      <legend className="text-xs font-medium text-slate-600">Age range</legend>
      <div className="flex items-center gap-2">
        <label htmlFor={minId} className="sr-only">
          Minimum age
        </label>
        <Input
          id={minId}
          type="number"
          inputMode="numeric"
          min={0}
          max={130}
          placeholder="Min"
          value={range.min}
          aria-invalid={invalid}
          onChange={(e) => setRange((r) => ({ ...r, min: e.target.value }))}
        />
        <span className="text-slate-400" aria-hidden>
          –
        </span>
        <label htmlFor={maxId} className="sr-only">
          Maximum age
        </label>
        <Input
          id={maxId}
          type="number"
          inputMode="numeric"
          min={0}
          max={130}
          placeholder="Max"
          value={range.max}
          aria-invalid={invalid}
          onChange={(e) => setRange((r) => ({ ...r, max: e.target.value }))}
        />
      </div>
      {invalid && (
        <p className="text-xs text-red-600" role="alert">
          Minimum age must not exceed maximum age.
        </p>
      )}
    </fieldset>
  );
}
