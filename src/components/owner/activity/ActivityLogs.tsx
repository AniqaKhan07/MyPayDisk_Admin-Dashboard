"use client";

import { useState } from "react";
import { Database } from "lucide-react";
import { activities } from "@/lib/activity-records";
import { ActivityFilters, emptyFilters } from "./ActivityFilters";
import { ActivityPagination } from "./ActivityPagination";
import { ActivityTable } from "./ActivityTable";

export function ActivityLogs() {
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [newestFirst, setNewestFirst] = useState(true);

  const q = filters.q.trim().toLowerCase();
  const rows = activities
    .filter((a) => {
      const day = a.at.slice(0, 10);
      return (
        `${a.description} ${a.user} ${a.record}`.toLowerCase().includes(q) &&
        (filters.category === "all" || a.category === filters.category) &&
        (filters.status === "all" || a.status === filters.status) &&
        (!filters.from || day >= filters.from) &&
        (!filters.to || day <= filters.to)
      );
    })
    .sort((a, b) => (newestFirst ? b.at.localeCompare(a.at) : a.at.localeCompare(b.at)));

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-linear-to-br from-card-from to-card-to shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4">
        <h2 className="font-semibold">Activity history</h2>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Database className="size-3.5" /> Illustrative sample data · Not live records</p>
      </div>
      <ActivityFilters value={filters} onChange={(next) => { setFilters(next); setPage(1); }} />
      <ActivityTable rows={rows.slice((page - 1) * size, page * size)} newestFirst={newestFirst} onSort={() => { setNewestFirst(!newestFirst); setPage(1); }} />
      <ActivityPagination page={page} size={size} total={rows.length} onPage={setPage} onSize={(s) => { setSize(s); setPage(1); }} />
    </section>
  );
}
