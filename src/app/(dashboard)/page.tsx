import { ArrowRight, BarChart3, Stethoscope, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Dashboard" };

/** Interim landing page. The analytics dashboard is built in Phase 5. */
export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Overview of doctors, patients and activity." />
      <Card className="flex flex-col items-center px-6 py-12 text-center">
        <span className="rounded-full bg-teal-50 p-3 text-teal-600">
          <BarChart3 className="size-6" aria-hidden />
        </span>
        <h2 className="mt-3 text-sm font-semibold text-slate-900">Analytics coming soon</h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Charts and statistics will appear here. Meanwhile, manage records below.
        </p>
        <div className="mt-6 grid w-full max-w-md gap-3 sm:grid-cols-2">
          <QuickLink href="/doctors" icon={Stethoscope} label="Manage doctors" />
          <QuickLink href="/patients" icon={Users} label="Manage patients" />
        </div>
      </Card>
    </>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof Users;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:border-teal-300 hover:bg-teal-50/50 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none"
    >
      <span className="flex items-center gap-2">
        <Icon className="size-4 text-teal-600" aria-hidden />
        {label}
      </span>
      <ArrowRight className="size-4 text-slate-400 group-hover:text-teal-600" aria-hidden />
    </Link>
  );
}
