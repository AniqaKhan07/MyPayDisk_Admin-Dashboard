import type { StatItem } from "@/types/analytics";

export function StatCard({ label, value, hint, highlight = false }: Omit<StatItem, "id">) {
  return (
    <div className={`rounded-2xl border bg-surface/90 p-4 shadow-card sm:p-5 ${highlight ? "border-primary/40" : "border-border/70"}`}>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={`mt-3 text-2xl font-medium sm:text-3xl tracking-tight ${highlight ? "text-primary" : ""}`}>{value}</p>
      <p className="mt-3 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

const columnClasses = {
  4: "sm:grid-cols-2 xl:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
} as const;

export function StatGrid({ stats, columns = 4 }: { stats: StatItem[]; columns?: keyof typeof columnClasses }) {
  return (
    <section aria-label="Headline metrics" className={`grid gap-4 ${columnClasses[columns]}`}>
      {stats.map(({ id, ...s }) => (
        <StatCard key={id} {...s} />
      ))}
    </section>
  );
}