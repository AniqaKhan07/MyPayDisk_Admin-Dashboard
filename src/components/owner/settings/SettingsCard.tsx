import type { ReactNode } from "react";

export function SettingsCard({ title, badge, children }: { title: string; badge?: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-linear-to-br from-card-from to-card-to shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-5">
        <h2 className="text-sm font-semibold">{title}</h2>
        {badge && <span className="rounded border border-border bg-surface px-2 py-0.5 text-xs text-muted-foreground">{badge}</span>}
      </div>
      {children}
    </section>
  );
}