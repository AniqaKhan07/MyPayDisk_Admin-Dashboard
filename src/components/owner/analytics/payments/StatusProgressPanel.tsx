import { formatNumber, formatPercent } from "@/lib/analytics/format";
import type { StatusProgressRow } from "@/types/analytics";

interface Props {
  title: string;
  subtitle: string;
  badge: string;
  rows: StatusProgressRow[];
  unit: string;
  note: { title: string; text: string };
}

export function StatusProgressPanel({ title, subtitle, badge, rows, unit, note }: Props) {
  const total = rows.reduce((a, r) => a + r.count, 0);

  return (
    <section className="flex flex-col rounded-2xl border border-border/70 bg-surface p-5 shadow-card">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="text-[11px] text-muted-foreground">{badge}</span>
      </header>

      <ul className="mt-6 space-y-5">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="flex items-baseline justify-between text-sm">
              <span>{r.label}</span>
              <span className="font-medium tabular-nums">
                {formatNumber(r.count)} · {formatPercent(r.count / total)}
              </span>
            </div>
            <div className="mt-2 h-2.5 rounded-full bg-chart-panel" role="presentation">
              <div className="h-full min-w-2.5 rounded-full" style={{ width: `${(r.count / total) * 100}%`, background: r.color }} />
            </div>
          </li>
        ))}
      </ul>

      <div aria-hidden className="mt-3 flex justify-between text-[11px] text-muted-foreground">
        <span>0</span>
        <span>{formatNumber(Math.round(total / 2))}</span>
        <span>
          {formatNumber(total)} {unit}
        </span>
      </div>

      <div className="mt-5 border-t border-chart-panel-border pt-4">
        <p className="text-xs font-semibold">{note.title}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{note.text}</p>
      </div>
    </section>
  );
}