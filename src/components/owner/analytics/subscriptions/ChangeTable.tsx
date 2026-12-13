import Link from "next/link";
import { formatUsd } from "@/lib/analytics/format";
import type { ChangeEvent, ChangeKind, PlanId } from "@/types/analytics";
import { NumberedPagination } from "../NumberPagination";

const pill = "inline-block rounded-full px-3 py-1 text-xs font-semibold";
const kindStyle: Record<ChangeKind, string> = {
  new: "bg-primary-soft text-primary",
  reactivated: "bg-primary-soft text-primary",
  upgrade: "bg-primary-soft text-primary",
  downgrade: "bg-primary-soft text-primary",
  cancelled: "bg-muted text-muted-foreground",
};

const columns = ["Professional", "Plan", "Status / change", "Effective date", "Monthly price", "Next renewal", "Action"];

interface Props {
  title: string;
  subtitle: string;
  badge: string;
  rows: ChangeEvent[];
  planNames: Record<PlanId, string>;
  kindLabels: Record<ChangeKind, string>;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function ChangeTable({ title, subtitle, badge, rows, planNames, kindLabels, page, pageSize, total, onPageChange }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-surface shadow-card">
     <header className="flex flex-wrap items-start justify-between gap-3 px-4 pb-4 pt-5 sm:px-6">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground">{badge}</span>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead>
            <tr className="border-y border-chart-panel-border bg-chart-panel text-xs text-muted-foreground">
              {columns.map((h) => (
                <th key={h} scope="col" className="px-6 py-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-10 text-center text-sm text-muted-foreground">
                  No change events match these filters. Choose another plan or change type to see more.
                </td>
              </tr>
            )}

            {rows.map((e) => (
              <tr key={e.id} className="border-b border-chart-panel-border/70 last:border-b-0">
                <td className="px-6 py-4">
                  <Link href={`/owner/professionals/${e.professional.id}`} className="text-[13px] text-primary underline underline-offset-2">
                    {e.professional.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">{e.professional.id}</p>
                </td>
                <td className="px-6 py-4 text-[13px]">{planNames[e.plan]}</td>
                <td className="px-6 py-4">
                  <span className={`${pill} ${kindStyle[e.kind]}`}>{kindLabels[e.kind]}</span>
                  <p className="mt-1 text-[11px] text-muted-foreground">{e.detail}</p>
                </td>
                <td className="px-6 py-4 text-[13px]">{e.date}</td>
                <td className="px-6 py-4 text-[13px] tabular-nums">{formatUsd(e.price)} / month</td>
                <td className="px-6 py-4 text-[13px]">{e.renewal ?? "— Cancelled"}</td>
                <td className="px-6 py-4">
                  <Link
                    href={`/owner/professionals/${e.professional.id}`}
                    className="inline-block whitespace-nowrap rounded-lg bg-primary-soft px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft/70"
                  >
                    View professional
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <NumberedPagination page={page} pageSize={pageSize} total={total} noun="change events" onPageChange={onPageChange} />
    </section>
  );
}