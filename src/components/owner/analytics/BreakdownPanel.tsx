import { formatNumber } from "@/lib/analytics/format";
import type { BreakdownRow } from "@/types/analytics";

interface Props {
  title: string;
  rows: BreakdownRow[];
  footnote: string;
  /** Softer, slate-toned title (used on the Bookings report). */
  mutedTitle?: boolean;
}

export function BreakdownPanel({ title, rows, footnote, mutedTitle = false }: Props) {
  return (
    <section className="rounded-2xl border border-border/70 bg-surface p-4 shadow-card sm:p-5">
      <h2 className={`text-sm font-semibold ${mutedTitle ? "text-muted-foreground" : ""}`}>{title}</h2>

      <dl className="mt-6 space-y-5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3">
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="flex items-baseline gap-4">
              <span className="text-xs text-muted-foreground">{row.tag}</span>
              <span className="min-w-14 text-right text-xl font-medium tabular-nums">{formatNumber(row.value)}</span>
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">{footnote}</p>
    </section>
  );
}