import { Table2 } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface TableColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  numeric?: boolean;
}

interface ChartCardProps<T> {
  title: string;
  description?: string;
  children: ReactNode;
  /** Every chart ships a table view, so no value is reachable only by hovering. */
  table: { caption: string; columns: TableColumn<T>[]; rows: T[]; getKey: (row: T) => string };
  className?: string;
  /** True while new data loads: keep the previous render, dimmed (no skeleton flash). */
  isRefetching?: boolean;
}

export function ChartCard<T>({
  title,
  description,
  children,
  table,
  className,
  isRefetching,
}: ChartCardProps<T>) {
  return (
    <Card className={cn("flex flex-col p-5", className)}>
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      </div>
      <div
        className={cn("flex-1 transition-opacity", isRefetching && "opacity-50")}
        aria-busy={isRefetching || undefined}
      >
        {children}
      </div>
      <details className="group mt-4 border-t border-slate-100 pt-3">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded text-xs font-medium text-slate-500 hover:text-slate-800 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
          <Table2 className="size-3.5" aria-hidden />
          <span className="group-open:hidden">Show data table</span>
          <span className="hidden group-open:inline">Hide data table</span>
        </summary>
        <div className="mt-3 max-h-72 overflow-auto">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">{table.caption}</caption>
            <thead className="sticky top-0 bg-white text-slate-500">
              <tr>
                {table.columns.map((c) => (
                  <th
                    key={c.key}
                    scope="col"
                    className={cn("py-1.5 pr-3 font-medium", c.numeric && "pr-0 text-right")}
                  >
                    {c.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {table.rows.map((row) => (
                <tr key={table.getKey(row)}>
                  {table.columns.map((c) => (
                    <td
                      key={c.key}
                      className={cn("py-1.5 pr-3", c.numeric && "pr-0 text-right tabular-nums")}
                    >
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Card>
  );
}
