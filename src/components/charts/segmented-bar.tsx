import { formatNumber } from "@/lib/format";
import { FILL_LABEL, SERIES } from "./chart-theme";

export interface Segment {
  key: string;
  label: string;
  value: number;
  /** Categorical slot fixed per entity (never by rank). */
  slot: keyof typeof SERIES;
}

/**
 * Tall segmented bar (one whole split into parts): 28px, 2px surface gaps,
 * share printed inside when it fits, legend in block order, focusable parts.
 */
export function SegmentedBar({ segments, ariaLabel }: { segments: Segment[]; ariaLabel: string }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const parts = segments.filter((s) => s.value > 0);
  if (total === 0) return <p className="text-sm text-slate-500">No data yet.</p>;

  const share = (v: number) => (v / total) * 100;
  const pct = (v: number) => `${Math.round(share(v))}%`;

  return (
    <div>
      <div className="flex h-7 w-full gap-0.5" role="group" aria-label={ariaLabel}>
        {parts.map((s) => {
          const width = share(s.value);
          return (
            <div
              key={s.key}
              tabIndex={0}
              role="img"
              aria-label={`${s.label}: ${formatNumber(s.value)} (${pct(s.value)})`}
              title={`${s.label}: ${formatNumber(s.value)} (${pct(s.value)})`}
              className="flex min-w-0 items-center rounded px-2 text-xs font-semibold outline-offset-2 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-teal-600"
              style={{
                width: `${width}%`,
                backgroundColor: SERIES[s.slot],
                color: FILL_LABEL[s.slot],
              }}
            >
              {/* Only print the share when the block is wide enough to hold it. */}
              {width >= 8 && <span className="truncate">{pct(s.value)}</span>}
            </div>
          );
        })}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {parts.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-slate-600">
            <span
              className="size-2.5 rounded-sm"
              style={{ backgroundColor: SERIES[s.slot] }}
              aria-hidden
            />
            {s.label}
            <span className="font-medium text-slate-900">{formatNumber(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
