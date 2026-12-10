import {
  bookingTrend,
  financialMetrics,
  keyMetrics,
  recentTransactions,
  upcomingAppointments,
} from "@/components/owner/dashboard/dashboard-data";
import { formatUsd } from "@/lib/currency";

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Builds the dashboard CSV from the seed snapshot. */
export function buildDashboardCsv(rangeLabel: string): string {
  const rows: (string | number)[][] = [
    ["MyPayDesk owner dashboard report"],
    ["Date range", rangeLabel],
    [],
    ["Section", "Metric", "Value", "Note"],
  ];

  keyMetrics.forEach((metric) => {
    rows.push(["Key platform metrics", metric.title, metric.value, metric.badge.label]);
    metric.rows?.forEach((row) => rows.push(["Key platform metrics", `${metric.title} · ${row.label}`, row.value, ""]));
  });
  financialMetrics.forEach((metric) => rows.push(["Financial overview", metric.title, metric.value, metric.badge.label]));
  bookingTrend.days.forEach((day) => rows.push(["Booking trend", day.label, day.value, ""]));

  rows.push([], ["Upcoming appointments"], ["Time", "Booking", "Service", "Professional", "Client", "Status"]);
  upcomingAppointments.rows.forEach((row) =>
    rows.push([`${row.date} ${row.time}`, row.bookingId, row.service, row.professional, row.client, row.status]),
  );

  rows.push([], ["Recent transactions"], ["ID", "Context", "Amount", "Status"]);
  recentTransactions.forEach((tx) => rows.push([tx.id, tx.context, formatUsd(tx.amount), tx.status]));

  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

/** Triggers a browser download. Client-only. */
export function downloadCsv(fileName: string, csv: string) {
  const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
