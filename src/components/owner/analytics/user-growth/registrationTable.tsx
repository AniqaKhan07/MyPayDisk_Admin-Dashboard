import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatNumber } from "@/lib/analytics/format";
import type { AccountRole, AccountStatus, Registration } from "@/types/analytics";

const statusStyle: Record<AccountStatus, string> = {
  active: "bg-primary-soft text-primary",
  inactive: "bg-muted text-muted-foreground",
  suspended: "bg-muted text-muted-foreground",
};

const roleMeta: Record<AccountRole, { label: string; action: string; basePath: string }> = {
  professional: { label: "Professional", action: "View profile", basePath: "/owner/professionals" },
  client: { label: "Client", action: "View client", basePath: "/owner/clients" },
};

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface Props {
  title: string;
  subtitle: string;
  rows: Registration[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function RegistrationTable({ title, subtitle, rows, page, pageSize, total, onPageChange }: Props) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const lastPage = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-surface shadow-card">
     <header className="px-4 pb-4 pt-5 sm:px-6">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-y border-chart-panel-border bg-chart-panel text-xs text-muted-foreground">
              {["Identity", "Role", "Registration date", "Account status", "Action"].map((h) => (
                <th key={h} scope="col" className="px-6 py-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const meta = roleMeta[r.role];
              return (
                <tr key={r.id} className="border-b border-chart-panel-border/70 last:border-b-0">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
                      >
                        {initials(r.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium">{r.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{r.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3">{meta.label}</td>
                  <td className="px-6 py-3">{r.date}</td>
                  <td className="px-6 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[r.status]}`}>
                      {capitalize(r.status)}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <Link
                      href={`${meta.basePath}/${r.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary-soft"
                    >
                      {meta.action}
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
<footer className="flex flex-wrap items-center justify-between gap-3 border-t border-chart-panel-border px-4 py-4 sm:px-6">
        <p className="text-xs text-muted-foreground">
          Showing {formatNumber(from)}–{formatNumber(to)} of {formatNumber(total)} registrations
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= lastPage}
            className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </footer>
    </section>
  );
}