"use client";

import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatNumber } from "@/lib/format";
import { AXIS_TICK, CHROME, INK, SERIES } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

export interface BarDatum {
  key: string;
  label: string;
  value: number;
  /** Secondary line in the tooltip, e.g. specialization · hospital. */
  detail?: string;
}

const ROW_HEIGHT = 34;

/** Ranked single-series bars: names on the axis, value at each bar's tip. */
export function HorizontalBarChart({
  data,
  unit,
  ariaLabel,
  labelWidth = 150,
}: {
  data: BarDatum[];
  unit: string;
  ariaLabel: string;
  labelWidth?: number;
}) {
  const details = new Map(data.map((d) => [d.label, d.detail]));
  const maxChars = Math.floor(labelWidth / 7);
  const truncate = (s: string) => (s.length > maxChars ? `${s.slice(0, maxChars - 1)}…` : s);

  return (
    <div style={{ height: data.length * ROW_HEIGHT + 8 }} role="figure" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={labelWidth}
            tick={{ ...AXIS_TICK, fill: INK.secondary }}
            tickFormatter={truncate}
            tickLine={false}
            axisLine={{ stroke: CHROME.axis }}
            interval={0}
          />
          <Tooltip
            cursor={false}
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={props.payload}
                label={props.label}
                unit={unit}
                formatHeading={(label) => {
                  const detail = details.get(label);
                  return detail ? `${label} · ${detail}` : label;
                }}
              />
            )}
          />
          <Bar
            dataKey="value"
            name={unit}
            fill={SERIES[1]}
            barSize={16}
            radius={[0, 4, 4, 0]}
            activeBar={{ fillOpacity: 0.75 }}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="value"
              position="right"
              formatter={(v: unknown) => formatNumber(Number(v))}
              style={{ fill: INK.secondary, fontSize: 12, fontWeight: 500 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
