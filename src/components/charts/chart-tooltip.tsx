import type { ReactNode } from "react";
import { formatNumber } from "@/lib/format";

interface TooltipEntry {
  value?: unknown;
  name?: unknown;
  dataKey?: unknown;
  color?: string;
  payload?: { fill?: string };
}

/** The subset of Recharts' tooltip content props this component reads. */
export interface ChartTooltipProps {
  active?: boolean;
  payload?: readonly TooltipEntry[];
  label?: ReactNode;
  /** Unit after the value, e.g. "patients". */
  unit?: string;
  formatHeading?: (label: string) => string;
}

/** Values lead (strong), labels follow; series keyed with a short line, not a box. */
export function ChartTooltip({ active, payload, label, unit, formatHeading }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const heading = formatHeading ? formatHeading(String(label)) : String(label);
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="mb-1 text-slate-500">{heading}</p>
      {payload.map((entry, i) => (
        <div key={String(entry.dataKey ?? entry.name ?? i)} className="flex items-center gap-2">
          <span
            className="h-0.5 w-3 rounded-full"
            style={{ backgroundColor: entry.color ?? entry.payload?.fill }}
            aria-hidden
          />
          <span className="text-sm font-semibold text-slate-900">
            {formatNumber(Number(entry.value ?? 0))}
          </span>
          {unit && <span className="text-slate-500">{unit}</span>}
        </div>
      ))}
    </div>
  );
}
