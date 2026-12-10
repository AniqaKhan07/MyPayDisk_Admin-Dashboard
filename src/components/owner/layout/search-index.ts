import {
  recentSignups,
  recentTransactions,
  upcomingAppointments,
} from "@/components/owner/dashboard/dashboard-data";
import { ownerNav } from "@/config/owner-nav";
import { formatUsd } from "@/lib/currency";
import { toSlug } from "@/lib/slug";
import type { OwnerHref } from "@/types/owner";

export type SearchKind = "Page" | "Professional" | "Client" | "Booking" | "Payment" | "Refund";

export interface SearchEntry {
  label: string;
  detail: string;
  kind: SearchKind;
  href: OwnerHref;
}

export const professionalHref = (name: string): OwnerHref => `/owner/professionals/${toSlug(name)}`;
export const clientHref = (name: string): OwnerHref => `/owner/clients/${toSlug(name)}`;

/** Client-side search over the seed records until a search API exists. */
function buildIndex(): readonly SearchEntry[] {
  const entries = new Map<string, SearchEntry>();
  const add = (entry: SearchEntry) => {
    if (!entries.has(entry.href)) entries.set(entry.href, entry);
  };

  ownerNav.items.forEach((item) => add({ label: item.label, detail: "Go to page", kind: "Page", href: item.href }));

  recentSignups.forEach((user) =>
    add({
      label: user.name,
      detail: user.email,
      kind: user.role,
      href: user.role === "Professional" ? professionalHref(user.name) : clientHref(user.name),
    }),
  );

  upcomingAppointments.rows.forEach((row) => {
    add({
      label: row.bookingId,
      detail: `${row.service} · ${row.professional} with ${row.client}`,
      kind: "Booking",
      href: `/owner/bookings/${row.bookingId}`,
    });
    add({ label: row.professional, detail: "Professional", kind: "Professional", href: professionalHref(row.professional) });
    add({ label: row.client, detail: "Client", kind: "Client", href: clientHref(row.client) });
  });

  recentTransactions.forEach((tx) =>
    add({
      label: tx.id,
      detail: `${tx.context} · ${formatUsd(tx.amount)} · ${tx.status}`,
      kind: tx.kind === "refund" ? "Refund" : "Payment",
      href: tx.kind === "refund" ? `/owner/payments/refunds/${tx.id}` : `/owner/payments/transactions/${tx.id}`,
    }),
  );

  return [...entries.values()];
}

export const searchIndex = buildIndex();

export function searchRecords(query: string, limit = 8): SearchEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return searchIndex
    .map((entry) => {
      const label = entry.label.toLowerCase();
      const score = label.startsWith(needle)
        ? 0
        : label.includes(needle)
          ? 1
          : `${entry.detail} ${entry.kind}`.toLowerCase().includes(needle)
            ? 2
            : -1;
      return { entry, score };
    })
    .filter((match) => match.score >= 0)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((match) => match.entry);
}
