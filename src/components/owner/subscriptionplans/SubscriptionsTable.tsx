"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { formatDate, planByName, plans, routes, subscriptions } from "@/lib/subscription-records";
import { Card, StatusBadge } from "./Shared";

const PAGE_SIZE = 8;
const field = "rounded-lg border border-border bg-background px-3 py-2 text-sm";
const cell = "px-4 py-3 max-md:block max-md:py-1 max-md:before:block max-md:before:text-xs max-md:before:text-muted-foreground max-md:before:content-[attr(data-label)]";

export function SubscriptionsTable() {
  const [filters, setFilters] = useState({ q: "", status: "all", plan: "all", from: "" });
  const [page, setPage] = useState(1);
  const update = (key: keyof typeof filters, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };
  const q = filters.q.trim().toLowerCase();
  const rows = subscriptions.filter((s) =>
    `${s.name} ${s.email} ${s.id}`.toLowerCase().includes(q) &&
    (filters.status === "all" || s.active === (filters.status === "active")) &&
    (filters.plan === "all" || s.plan === filters.plan) &&
    s.start >= filters.from);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const first = (page - 1) * PAGE_SIZE;

  return (
    <Card className="overflow-hidden">
      <div className="space-y-4 p-4">
        <h2 className="font-semibold">All subscriptions <span className="ml-1 text-sm font-normal text-muted-foreground">{rows.length} records</span></h2>
        <div className="flex flex-wrap gap-2">
          <label className={`${field} flex w-full items-center gap-2 sm:w-80`}>
            <Search className="size-4 text-muted-foreground" />
            <input className="w-full bg-transparent" aria-label="Search" placeholder="Search professional, email or subscription ID" value={filters.q} onChange={(e) => update("q", e.target.value)} />
          </label>
          <select className={field} aria-label="Status" value={filters.status} onChange={(e) => update("status", e.target.value)}>
            <option value="all">Status: All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select className={field} aria-label="Plan" value={filters.plan} onChange={(e) => update("plan", e.target.value)}>
            <option value="all">Plan: All</option>
            {plans.map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
          <label className={`${field} flex items-center gap-2`}>
            Start date
            <input type="date" className="bg-transparent" value={filters.from} onChange={(e) => update("from", e.target.value)} />
          </label>
        </div>
      </div>
      <div className="overflow-x-auto">
      <table className="w-full text-left text-sm max-md:block md:min-w-[860px]">
          <thead className="bg-surface text-xs text-muted-foreground max-md:hidden">
            <tr>{["Professional", "Subscription", "Plan / month", "Status", "Start date", "Renewal¹", ""].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="max-md:block">
            {rows.slice(first, first + PAGE_SIZE).map((s) => (
              <tr key={s.id} className="border-t border-border hover:bg-primary-soft max-md:grid max-md:grid-cols-2 max-md:py-3">
                <td className="px-4 py-3 max-md:col-span-2">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">{s.initials}</span>
                    <div className="min-w-0"><p className="font-medium">{s.name}</p><p className="truncate text-xs text-muted-foreground">{s.email}</p></div>
                  </div>
                </td>
                <td data-label="Subscription" className={cell}>{s.id}</td>
                <td data-label="Plan / month" className={`${cell} whitespace-nowrap`}><b className="font-medium">{s.plan}</b> <span className="text-xs text-muted-foreground">${planByName(s.plan).price}/mo</span></td>
                <td data-label="Status" className={cell}><StatusBadge active={s.active} /></td>
                <td data-label="Start date" className={`${cell} whitespace-nowrap`}>{formatDate(s.start)}</td>
                <td data-label="Renewal" className={`${cell} whitespace-nowrap`}>{s.renewal ? formatDate(s.renewal) : "—"}</td>
                <td className="px-4 py-3"><Link href={`${routes.list}/${s.id}`} className="inline-flex items-center gap-1 font-medium text-primary">View <ChevronRight className="size-4" /></Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-8 text-center text-sm text-muted-foreground">No subscriptions match. Change the search or filters.</p>}
      </div>
     <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 text-xs text-muted-foreground">
        <span>Showing {rows.length ? first + 1 : 0}–{Math.min(first + PAGE_SIZE, rows.length)} of {rows.length} subscriptions</span>
        <div className="flex items-center gap-2">
          <button aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40"><ChevronLeft className="size-4" /></button>
          <span className="rounded bg-primary-soft px-2.5 py-1 text-primary">{page}</span>
          <button aria-label="Next page" disabled={page === pages} onClick={() => setPage(page + 1)} className="disabled:opacity-40"><ChevronRight className="size-4" /></button>
        </div>
      </div>
    </Card>
  );
}
