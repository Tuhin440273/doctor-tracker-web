import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-semibold text-teal-800",
        className,
      )}
      aria-hidden
    >
      {initials(name) || "?"}
    </span>
  );
}
