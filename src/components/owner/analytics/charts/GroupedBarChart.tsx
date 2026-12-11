import { niceScale } from "@/lib/analytics/chart-scale";
import type { BarGroup } from "@/types/analytics";
import { ChartFrame } from "./ChartFrame";

interface Props {
  groups: BarGroup[];
  formatY: (value: number) => string;
  intervals?: number;
  ariaLabel: string;
}

export function GroupedBarChart({ groups, formatY, intervals = 4, ariaLabel }: Props) {
  const { max, ticks } = niceScale(Math.max(...groups.flatMap((g) => g.bars.map((b) => b.value))), intervals);
  const xLabels = groups.map((g, i) => ({ text: g.label, at: (i + 0.5) / groups.length }));
  const summary = `${ariaLabel}: ${groups.map((g) => `${g.label} ${g.bars.map((b) => `${b.label} ${b.display}`).join(", ")}`).join("; ")}`;

  return (
    <ChartFrame bare yLabels={ticks.map(formatY)} xLabels={xLabels} label={summary}>
      <div className="flex size-full">
        {groups.map((g) => (
          <div key={g.label} className="flex flex-1 items-end justify-center gap-1.5">
            {g.bars.map((b) => (
              <div
                key={b.label}
                className="relative rounded-t-[3px]"
                style={{ height: `${(b.value / max) * 100}%`, width: b.width ?? 24, background: b.color }}
              >
                <span
                  className={`absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap text-[11px] ${
                    b.emphasis ? "font-medium text-primary" : "text-muted-foreground"
                  }`}
                >
                  {b.display}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </ChartFrame>
  );
}