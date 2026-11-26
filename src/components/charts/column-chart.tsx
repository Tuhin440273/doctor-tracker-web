"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AXIS_TICK, CHROME, SERIES } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

export interface ColumnDatum {
  key: string;
  label: string;
  value: number;
  /** Optional long label for the tooltip (e.g. full date). */
  tooltipLabel?: string;
}

/** Single-series columns: <=24px thick, 4px rounded cap, square at the baseline. */
export function ColumnChart({
  data,
  unit,
  ariaLabel,
  height = 240,
  showAllTicks = false,
}: {
  data: ColumnDatum[];
  unit: string;
  ariaLabel: string;
  height?: number;
  /** Few ordinal categories (e.g. age groups): label every column. */
  showAllTicks?: boolean;
}) {
  const tooltipLabels = new Map(data.map((d) => [d.label, d.tooltipLabel ?? d.label]));
  return (
    <div style={{ height }} role="figure" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          barCategoryGap="20%"
        >
          <CartesianGrid vertical={false} stroke={CHROME.grid} />
          <XAxis
            dataKey="label"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={{ stroke: CHROME.axis }}
            minTickGap={12}
            interval={showAllTicks ? 0 : "preserveEnd"}
            tickMargin={8}
          />
          <YAxis
            allowDecimals={false}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={36}
          />
          <Tooltip
            cursor={false}
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={props.payload}
                label={props.label}
                unit={unit}
                formatHeading={(label) => tooltipLabels.get(label) ?? label}
              />
            )}
          />
          <Bar
            dataKey="value"
            name={unit}
            fill={SERIES[1]}
            maxBarSize={24}
            radius={[4, 4, 0, 0]}
            activeBar={{ fillOpacity: 0.75 }}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
