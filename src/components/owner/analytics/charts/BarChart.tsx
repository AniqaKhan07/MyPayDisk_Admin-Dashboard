import { niceScale } from "@/lib/analytics/chart-scale";
import type { BarDatum } from "@/types/analytics";
import { ChartFrame } from "./ChartFrame";

interface Props {
  data: BarDatum[];
  intervals?: number;
  ariaLabel: string;
}

export function BarChart({ data, intervals = 3, ariaLabel }: Props) {
  const { max, ticks } = niceScale(Math.max(...data.map((d) => d.value)), intervals);
  const xLabels = data.map((d, i) => ({ text: d.label, at: (i + 0.5) / data.length }));
  const summary = `${ariaLabel}: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`;

  return (
    <ChartFrame yLabels={ticks.map((t) => String(Math.round(t)))} xLabels={xLabels} label={summary}>
      <div className="flex size-full">
        {data.map((d) => (
          <div key={d.label} className="flex flex-1 items-end justify-center">
            <div
              className="w-14 max-w-[40%] rounded-t-[3px]"
              style={{ height: `${(d.value / max) * 100}%`, background: d.color }}
            />
          </div>
        ))}
      </div>
    </ChartFrame>
  );
}