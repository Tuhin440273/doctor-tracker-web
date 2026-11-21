"use client";

import { Check, ChevronsUpDown, X } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { fieldBase } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useDoctorSearch } from "@/hooks/api/use-doctors";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";
import type { DoctorSummary } from "@/types/api";

interface DoctorPickerProps {
  id: string;
  /** Currently selected doctor (summary is needed to show its name). */
  value: DoctorSummary | null;
  onChange: (doctor: DoctorSummary | null) => void;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
  "aria-label"?: string;
}

/**
 * Accessible combobox (WAI-ARIA pattern) that searches doctors server-side,
 * 20 at a time, instead of loading every doctor into the browser.
 */
export function DoctorPicker({
  id,
  value,
  onChange,
  placeholder = "Search doctors…",
  disabled,
  allowClear = false,
  ...aria
}: DoctorPickerProps) {
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const debounced = useDebouncedValue(query.trim(), 250);

  const { data, isFetching, isError, isPlaceholderData } = useDoctorSearch(debounced, open);
  const options = data?.data ?? [];
  // While the visible list belongs to an older query, selecting from it could pick the wrong doctor.
  const stale = isPlaceholderData || query.trim() !== debounced;

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const select = (doctor: DoctorSummary) => {
    if (stale) return;
    onChange({
      _id: doctor._id,
      name: doctor.name,
      specialization: doctor.specialization,
      hospital: doctor.hospital,
    });
    close();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) setOpen(true);
        else setActiveIndex((i) => Math.min(i + 1, options.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Enter":
        if (open && options[activeIndex]) {
          event.preventDefault();
          select(options[activeIndex]);
        }
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          event.stopPropagation(); // do not close the surrounding dialog
          close();
        }
        break;
      case "Tab":
        close();
        break;
    }
  };

  const activeOptionId = open && options[activeIndex] ? `${listboxId}-${activeIndex}` : undefined;

  return (
    <div className="relative">
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={activeOptionId}
        autoComplete="off"
        disabled={disabled}
        placeholder={value ? value.name : placeholder}
        value={open ? query : (value?.name ?? "")}
        onChange={(e) => {
          setQuery(e.target.value);
          setActiveIndex(0);
          if (!open) setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={close}
        onKeyDown={onKeyDown}
        className={cn(fieldBase, "h-10 pr-16", value && !open && "font-medium")}
        {...aria}
      />
      <div className="absolute inset-y-0 right-2 flex items-center gap-1">
        {isFetching && open && <Spinner className="text-slate-400" label="Searching doctors" />}
        {allowClear && value && !disabled && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onChange(null);
              inputRef.current?.focus();
            }}
            className="rounded p-1 text-slate-400 hover:text-slate-600 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none"
            aria-label="Clear selected doctor"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
        <ChevronsUpDown className="size-4 text-slate-400" aria-hidden />
      </div>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Doctors"
          aria-busy={stale || undefined}
          className={cn(
            "absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg transition-opacity",
            stale && options.length > 0 && "opacity-60",
          )}
        >
          {isError && <li className="px-3 py-2 text-red-600">Could not load doctors.</li>}
          {!isError && options.length === 0 && (
            <li className="px-3 py-2 text-slate-500">
              {isFetching || !data ? "Searching…" : "No doctors found."}
            </li>
          )}
          {options.map((doctor, index) => {
            const selected = doctor._id === value?._id;
            return (
              <li
                key={doctor._id}
                id={`${listboxId}-${index}`}
                role="option"
                aria-selected={selected}
                onMouseDown={(e) => e.preventDefault()} // keep focus in the input
                onClick={() => select(doctor)}
                onMouseEnter={() => setActiveIndex(index)}
                className={cn(
                  "flex cursor-pointer items-start gap-2 px-3 py-2",
                  index === activeIndex && "bg-teal-50",
                )}
              >
                <Check
                  className={cn("mt-0.5 size-4 shrink-0 text-teal-600", !selected && "invisible")}
                  aria-hidden
                />
                <span className="min-w-0">
                  <span className="block truncate font-medium text-slate-900">{doctor.name}</span>
                  <span className="block truncate text-xs text-slate-500">
                    {doctor.specialization} · {doctor.hospital}
                  </span>
                </span>
              </li>
            );
          })}
          {data && data.meta.total > options.length && (
            <li className="border-t border-slate-100 px-3 py-2 text-xs text-slate-500" aria-hidden>
              Showing {options.length} of {data.meta.total}. Type to narrow results.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
