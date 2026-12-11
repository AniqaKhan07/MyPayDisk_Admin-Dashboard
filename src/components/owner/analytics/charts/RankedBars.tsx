import { niceScale } from "@/lib/analytics/chart-scale";
import type { RankedBar } from "@/types/analytics";

interface Props {
  rows: RankedBar[];
  intervals?: number;
  ariaLabel: string;
}

const GRID = "grid grid-cols-[3.5rem_1fr_6rem] items-center gap-3 sm:grid-cols-[4rem_1fr_7rem]";

export function RankedBars({ rows, intervals = 3, ariaLabel }: Props) {
  const { max, ticks } = niceScale(Math.max(...rows.map((r) => r.value)), intervals);
  const axis = [...ticks].reverse();
  const summary = `${ariaLabel}: ${rows.map((r) => `${r.label} ${r.display}`).join(", ")}`;

  return (
    <div role="img" aria-label={summary} className="pt-2">
      <ul className="space-y-5">
        {rows.map((r) => (
          <li key={r.label} className={GRID}>
            <span className="text-xs">{r.label}</span>
            <div className="h-7 overflow-hidden rounded-md bg-chart-panel">
              <div className="h-full rounded-md" style={{ width: `${(r.value / max) * 100}%`, background: r.color }} />
            </div>
            <span className="text-xs font-semibold tabular-nums">{r.display}</span>
          </li>
        ))}
      </ul>

      <div aria-hidden className={`${GRID} mt-4`}>
        <span />
        <div className="flex justify-between text-[11px] tabular-nums text-muted-foreground">
          {axis.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <span />
      </div>
    </div>
  );
}