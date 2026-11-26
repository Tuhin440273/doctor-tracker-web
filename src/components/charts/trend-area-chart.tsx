"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AXIS_TICK, CHROME, SERIES } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

export interface TrendPoint {
  key: string;
  label: string;
  value: number;
}

/** Single-series change over time: 2px line + 10% wash, crosshair tooltip. */
export function TrendAreaChart({
  data,
  unit,
  ariaLabel,
  height = 260,
}: {
  data: TrendPoint[];
  unit: string;
  ariaLabel: string;
  height?: number;
}) {
  return (
    <div style={{ height }} role="figure" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={CHROME.grid} />
          <XAxis
            dataKey="label"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={{ stroke: CHROME.axis }}
            minTickGap={16}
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
            cursor={{ stroke: CHROME.axis, strokeWidth: 1 }}
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={props.payload}
                label={props.label}
                unit={unit}
              />
            )}
          />
          <Area
            type="monotone"
            dataKey="value"
            name={unit}
            stroke={SERIES[1]}
            strokeWidth={2}
            fill={SERIES[1]}
            fillOpacity={0.1}
            dot={false}
            activeDot={{ r: 4, fill: SERIES[1], stroke: CHROME.surface, strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
