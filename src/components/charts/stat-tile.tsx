import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: number;
  icon: LucideIcon;
  /** Signed change vs a named period; up is treated as good. */
  delta?: { percent: number | null; period: string };
  hint?: string;
  decimals?: number;
}

export function StatTile({ label, value, icon: Icon, delta, hint, decimals = 0 }: StatTileProps) {
  const formatted =
    decimals > 0
      ? value.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : formatNumber(value);

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className="hidden rounded-lg bg-teal-50 p-2 text-teal-600 sm:inline-flex">
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {formatted}
      </p>
      {delta && <Delta {...delta} />}
      {hint && !delta && <p className="mt-2 text-xs text-slate-500">{hint}</p>}
      {hint && delta && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}

function Delta({ percent, period }: { percent: number | null; period: string }) {
  if (percent === null) {
    return <p className="mt-2 text-xs text-slate-500">No data for {period} to compare</p>;
  }
  const up = percent > 0;
  const flat = percent === 0;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  // Direction is carried by icon + sign + words, never by color alone.
  return (
    <p className="mt-2 flex items-center gap-1 text-xs">
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-semibold",
          flat ? "text-slate-600" : up ? "text-[#006300]" : "text-[#d03b3b]",
        )}
      >
        <Icon className="size-3.5" aria-hidden />
        {up ? "+" : ""}
        {percent.toLocaleString("en-US", { maximumFractionDigits: 1 })}%
      </span>
      <span className="text-slate-500">vs {period}</span>
    </p>
  );
}
