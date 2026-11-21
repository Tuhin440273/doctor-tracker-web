import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-teal-600 text-white shadow-sm">
        <Activity className="size-4.5" aria-hidden />
      </span>
      <span className="text-base font-semibold tracking-tight text-slate-900">Doctor Tracker</span>
    </span>
  );
}
