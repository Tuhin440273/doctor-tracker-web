"use client";

import { CalendarPlus, RefreshCw, Stethoscope, UserRoundPlus, Users } from "lucide-react";
import Link from "next/link";
import { useId, useMemo } from "react";
import { ChartCard } from "@/components/charts/chart-card";
import { ColumnChart, type ColumnDatum } from "@/components/charts/column-chart";
import { HorizontalBarChart, type BarDatum } from "@/components/charts/horizontal-bar-chart";
import { SegmentedBar, type Segment } from "@/components/charts/segmented-bar";
import { StatTile } from "@/components/charts/stat-tile";
import { TrendAreaChart, type TrendPoint } from "@/components/charts/trend-area-chart";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/states";
import { useAnalyticsOverview } from "@/hooks/api/use-analytics";
import { useListParams, type ListParamsSchema } from "@/hooks/use-list-params";
import { getErrorMessage } from "@/lib/api-client";
import { formatDateTime, formatNumber } from "@/lib/format";
import type { AnalyticsOverview } from "@/types/api";

const PARAMS = { months: { type: "number", default: 12 } } satisfies ListParamsSchema;
const PERIOD_OPTIONS = [3, 6, 12, 24] as const;
const TOP_N = 10;

const GENDER_SEGMENTS: Record<string, { label: string; slot: Segment["slot"] }> = {
  female: { label: "Female", slot: 1 },
  male: { label: "Male", slot: 2 },
  other: { label: "Other", slot: 3 },
  unspecified: { label: "Not specified", slot: 4 },
};

const shortDay = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const longDay = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const utcDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

export function DashboardView() {
  const { params, setParams } = useListParams(PARAMS);
  const periodId = useId();
  const months = PERIOD_OPTIONS.includes(params.months as (typeof PERIOD_OPTIONS)[number])
    ? (params.months as number)
    : 12;

  const { data, isLoading, isError, error, refetch, isFetching, isPlaceholderData } =
    useAnalyticsOverview({ months, topDoctors: TOP_N });

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={
          data
            ? `Live statistics from the clinic database · Updated ${formatDateTime(data.generatedAt)}`
            : "Live statistics from the clinic database."
        }
      />

      {/* Filters: one row above everything they scope. */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label htmlFor={periodId} className="block text-xs font-medium text-slate-600">
            Registration trend period
          </label>
          <Select
            id={periodId}
            value={months}
            onChange={(e) => setParams({ months: Number(e.target.value) })}
            className="w-44"
          >
            {PERIOD_OPTIONS.map((m) => (
              <option key={m} value={m}>
                Last {m} months
              </option>
            ))}
          </Select>
        </div>
        <Button variant="outline" onClick={() => refetch()} loading={isFetching && !isLoading}>
          {!(isFetching && !isLoading) && <RefreshCw className="size-4" aria-hidden />}
          Refresh
        </Button>
      </div>

      {isError && !data ? (
        <Card>
          <ErrorState
            title="Could not load analytics"
            message={getErrorMessage(error)}
            onRetry={() => refetch()}
          />
        </Card>
      ) : isLoading || !data ? (
        <DashboardSkeleton />
      ) : (
        <DashboardContent data={data} months={months} refetching={isPlaceholderData} />
      )}
    </>
  );
}

function DashboardContent({
  data,
  months,
  refetching,
}: {
  data: AnalyticsOverview;
  months: number;
  refetching: boolean;
}) {
  const { summary } = data;

  const monthly = useMemo<TrendPoint[]>(
    () => data.registrationTrend.map((p) => ({ key: p.period, label: p.label, value: p.patients })),
    [data.registrationTrend],
  );
  const daily = useMemo<ColumnDatum[]>(
    () =>
      data.dailyRegistrations.map((d) => ({
        key: d.date,
        label: shortDay.format(utcDate(d.date)),
        tooltipLabel: longDay.format(utcDate(d.date)),
        value: d.patients,
      })),
    [data.dailyRegistrations],
  );
  const perDoctor = useMemo<BarDatum[]>(
    () =>
      data.patientsPerDoctor.map((d) => ({
        key: d.doctorId,
        label: d.name,
        value: d.patientCount,
        detail: d.specialization,
      })),
    [data.patientsPerDoctor],
  );
  const bySpecialization = useMemo<BarDatum[]>(
    () =>
      data.doctorsBySpecialization
        .slice(0, TOP_N)
        .map((d) => ({ key: d.specialization, label: d.specialization, value: d.count })),
    [data.doctorsBySpecialization],
  );
  const byCondition = useMemo<BarDatum[]>(
    () =>
      data.patientsByCondition.map((d) => ({
        key: d.condition,
        label: d.condition,
        value: d.count,
      })),
    [data.patientsByCondition],
  );
  const byAge = useMemo<ColumnDatum[]>(
    () =>
      data.patientsByAgeGroup.map((g) => ({
        key: g.range,
        label: g.range,
        tooltipLabel: `Age ${g.range}`,
        value: g.count,
      })),
    [data.patientsByAgeGroup],
  );
  const genders = useMemo<Segment[]>(
    () =>
      // Fixed entity order (female, male, other, unspecified) so colors never follow rank.
      Object.entries(GENDER_SEGMENTS).map(([key, meta]) => ({
        key,
        label: meta.label,
        slot: meta.slot,
        value: data.patientsByGender.find((g) => g.gender === key)?.count ?? 0,
      })),
    [data.patientsByGender],
  );

  const monthlyTotal = monthly.reduce((s, p) => s + p.value, 0);
  const dailyTotal = daily.reduce((s, d) => s + d.value, 0);

  return (
    <div className="space-y-6">
      {/* Headline figures */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatTile
          label="Total doctors"
          value={summary.totalDoctors}
          icon={Stethoscope}
          hint={`${formatNumber(summary.newDoctorsThisMonth)} joined this month`}
        />
        <StatTile
          label="Total patients"
          value={summary.totalPatients}
          icon={Users}
          hint={`${formatNumber(summary.newPatientsThisMonth)} registered this month`}
        />
        <StatTile
          label="Avg. patients per doctor"
          value={summary.avgPatientsPerDoctor}
          decimals={1}
          icon={UserRoundPlus}
          hint={`${formatNumber(summary.doctorsWithoutPatients)} doctors without patients`}
        />
        <StatTile
          label="New patients this month"
          value={summary.newPatientsThisMonth}
          icon={CalendarPlus}
          delta={{ percent: summary.patientGrowthPercent, period: "last month" }}
          hint={`${formatNumber(summary.newPatientsLastMonth)} last month`}
        />
      </div>

      {/* Date-based statistics */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Patient registrations per month"
          description={`${formatNumber(monthlyTotal)} new patients in the last ${months} months`}
          isRefetching={refetching}
          table={{
            caption: "Patient and doctor registrations per month",
            rows: data.registrationTrend,
            getKey: (r) => r.period,
            columns: [
              { key: "month", header: "Month", cell: (r) => r.label },
              {
                key: "patients",
                header: "New patients",
                cell: (r) => formatNumber(r.patients),
                numeric: true,
              },
              {
                key: "doctors",
                header: "New doctors",
                cell: (r) => formatNumber(r.doctors),
                numeric: true,
              },
            ],
          }}
        >
          <TrendAreaChart
            data={monthly}
            unit="patients"
            ariaLabel={`Line chart of new patient registrations per month over the last ${months} months`}
          />
        </ChartCard>

        <ChartCard
          title="Daily registrations"
          description={`${formatNumber(dailyTotal)} new patients in the last 30 days`}
          table={{
            caption: "New patients per day, last 30 days",
            rows: daily,
            getKey: (r) => r.key,
            columns: [
              { key: "date", header: "Date", cell: (r) => r.tooltipLabel },
              {
                key: "patients",
                header: "New patients",
                cell: (r) => formatNumber(r.value),
                numeric: true,
              },
            ],
          }}
        >
          <ColumnChart
            data={daily}
            unit="patients"
            ariaLabel="Column chart of new patients per day for the last 30 days"
            height={260}
          />
        </ChartCard>
      </div>

      {/* Patients per doctor + specialization mix */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Patients per doctor"
          description={`Top ${perDoctor.length} doctors by assigned patients · average ${summary.avgPatientsPerDoctor.toLocaleString("en-US", { maximumFractionDigits: 1 })}`}
          table={{
            caption: "Patients per doctor, top doctors",
            rows: data.patientsPerDoctor,
            getKey: (r) => r.doctorId,
            columns: [
              {
                key: "doctor",
                header: "Doctor",
                cell: (r) => (
                  <Link
                    href={`/doctors/${r.doctorId}`}
                    className="font-medium text-teal-700 hover:underline"
                  >
                    {r.name}
                  </Link>
                ),
              },
              { key: "spec", header: "Specialization", cell: (r) => r.specialization },
              {
                key: "patients",
                header: "Patients",
                cell: (r) => formatNumber(r.patientCount),
                numeric: true,
              },
            ],
          }}
        >
          {perDoctor.length ? (
            <HorizontalBarChart
              data={perDoctor}
              unit="patients"
              ariaLabel="Bar chart ranking doctors by number of assigned patients"
              labelWidth={170}
            />
          ) : (
            <p className="text-sm text-slate-500">No patients have been assigned yet.</p>
          )}
        </ChartCard>

        <ChartCard
          title="Doctors by specialization"
          description={
            data.doctorsBySpecialization.length > TOP_N
              ? `Top ${TOP_N} of ${data.doctorsBySpecialization.length} specializations`
              : `${data.doctorsBySpecialization.length} specializations`
          }
          table={{
            caption: "Number of doctors per specialization",
            rows: data.doctorsBySpecialization,
            getKey: (r) => r.specialization,
            columns: [
              { key: "spec", header: "Specialization", cell: (r) => r.specialization },
              {
                key: "doctors",
                header: "Doctors",
                cell: (r) => formatNumber(r.count),
                numeric: true,
              },
            ],
          }}
        >
          <HorizontalBarChart
            data={bySpecialization}
            unit="doctors"
            ariaLabel="Bar chart of doctors per specialization"
          />
        </ChartCard>
      </div>

      {/* Patient population */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Most common conditions"
          description="Top 10 patient conditions"
          table={{
            caption: "Patients per condition, top 10",
            rows: data.patientsByCondition,
            getKey: (r) => r.condition,
            columns: [
              { key: "condition", header: "Condition", cell: (r) => r.condition },
              {
                key: "patients",
                header: "Patients",
                cell: (r) => formatNumber(r.count),
                numeric: true,
              },
            ],
          }}
        >
          <HorizontalBarChart
            data={byCondition}
            unit="patients"
            ariaLabel="Bar chart of the most common patient conditions"
            labelWidth={130}
          />
        </ChartCard>

        {/* Age + gender stack in one column so neither card is stretched empty. */}
        <div className="flex flex-col gap-6">
          <ChartCard
            title="Age distribution"
            description="Patients per age group"
            table={{
              caption: "Patients per age group",
              rows: data.patientsByAgeGroup,
              getKey: (r) => r.range,
              columns: [
                { key: "range", header: "Age group", cell: (r) => r.range },
                {
                  key: "patients",
                  header: "Patients",
                  cell: (r) => formatNumber(r.count),
                  numeric: true,
                },
              ],
            }}
          >
            <ColumnChart
              data={byAge}
              unit="patients"
              ariaLabel="Column chart of patients per age group"
              height={200}
              showAllTicks
            />
          </ChartCard>

          <ChartCard
            title="Gender split"
            description={`Share of ${formatNumber(summary.totalPatients)} patients`}
            table={{
              caption: "Patients by gender",
              rows: genders.filter((g) => g.value > 0),
              getKey: (r) => r.key,
              columns: [
                { key: "gender", header: "Gender", cell: (r) => r.label },
                {
                  key: "patients",
                  header: "Patients",
                  cell: (r) => formatNumber(r.value),
                  numeric: true,
                },
                {
                  key: "share",
                  header: "Share",
                  cell: (r) =>
                    `${((r.value / Math.max(summary.totalPatients, 1)) * 100).toFixed(1)}%`,
                  numeric: true,
                },
              ],
            }}
          >
            <SegmentedBar segments={genders} ariaLabel="Patients by gender" />
          </ChartCard>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading analytics">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </div>
  );
}
