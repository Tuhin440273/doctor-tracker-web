import { Stethoscope } from "lucide-react";

// Temporary Phase 0 placeholder. Replaced by the dashboard in later phases.
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="rounded-2xl bg-teal-600 p-3 text-white">
          <Stethoscope className="size-8" aria-hidden />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">Doctor Tracker</h1>
        <p className="text-sm text-slate-500">Frontend scaffold is running.</p>
      </div>
    </main>
  );
}
