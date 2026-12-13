import type { ReactNode } from "react";

export interface LegendItem {
  label: string;
  color: string;
}

interface Props {
  title: string;
  subtitle: string;
  badge: string;
  legend?: LegendItem[];
  footer?: string;
  showSampleNote?: boolean;
  
  footerStyle?: "panel" | "plain";
  children: ReactNode;
}

export function ChartCard({
  title,
  subtitle,
  badge,
  legend = [],
  footer,
  showSampleNote = true,
  footerStyle = "panel",
  children,
}: Props) {
  return (
    <section className="flex flex-col rounded-2xl border border-border/70 bg-surface p-4 shadow-card sm:p-5">
      <header className="flex items-start justify-between gap-3">
       <div className="min-w-0">
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground">{badge}</span>
      </header>

      <ul className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {legend.map((l) => (
          <li key={l.label} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px]" style={{ background: l.color }} aria-hidden />
            {l.label}
          </li>
        ))}
        {showSampleNote && <li className="text-muted-foreground/80">Sample data · Not connected to live records</li>}
      </ul>

      <div className="mt-4 flex-1">{children}</div>

      {footer &&
        (footerStyle === "panel" ? (
          <p className="mt-4 rounded-lg bg-chart-panel px-4 py-3 text-[11px] text-muted-foreground">{footer}</p>
        ) : (

          <p className="mt-4 text-[11px] text-muted-foreground">{footer}</p>
        ))}
    </section>
  );
}