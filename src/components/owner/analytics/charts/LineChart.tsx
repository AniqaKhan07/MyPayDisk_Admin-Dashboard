import { niceScale } from "@/lib/analytics/chart-scale";
import type { ChartSeries } from "@/types/analytics";
import { ChartFrame } from "./ChartFrame";

interface Props {
  labels: string[];
  series: ChartSeries[];
  formatY?: (value: number) => string;

  intervals?: number;
  yMax?: number;
  ariaLabel: string;
}

const defaultFormat = (v: number) => String(Math.round(v));

export function LineChart({ labels, series, formatY = defaultFormat, intervals = 4, yMax, ariaLabel }: Props) {
  const n = labels.length;
  const { max, ticks } = yMax
    ? { max: yMax, ticks: Array.from({ length: intervals + 1 }, (_, i) => (yMax * (intervals - i)) / intervals) }
    : niceScale(Math.max(...series.flatMap((s) => s.values)), intervals);

  const xAt = (i: number) => (n <= 1 ? 0.5 : i / (n - 1));
  const yAt = (v: number) => 100 - (v / max) * 100;

  // Few points: label every point under it. Many points: four evenly spaced labels (Sep 1, 10, 20, 30).
  const xLabels =
    n <= 5
      ? labels.map((text, i) => ({ text, at: xAt(i) }))
      : [0, 0.31, 0.65, 1].map((f, k) => ({ text: labels[Math.round(f * (n - 1))], at: (k + 0.5) / 4 }));

  return (
    <ChartFrame yLabels={ticks.map(formatY)} xLabels={xLabels} label={ariaLabel}>
      {n > 1 ? (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          {series.map((s) => (
            <path
              key={s.key}
              d={s.values.map((v, i) => `${i ? "L" : "M"}${(xAt(i) * 100).toFixed(2)},${yAt(v).toFixed(2)}`).join(" ")}
              fill="none"
              stroke={s.color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      ) : (
        series.map((s) => (
          <span
            key={s.key}
            className="absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full"
            style={{ left: "50%", bottom: `${(s.values[0] / max) * 100}%`, background: s.color }}
          />
        ))
      )}
    </ChartFrame>
  );
}