"use client";

import { useEffect, useMemo, useState } from "react";
import { Archive, Bell, PanelBottom } from "lucide-react";
import { SurfaceCard, SurfaceCardFooter, SurfaceCardHeader } from "@/components/owner/shared/SurfaceCard";

import { StatusChip } from "@/components/owner/shared/StatusChip";
import { EmptyState } from "@/components/owner/shared/EmptyState";
import type { NotificationRecord } from "@/types/notifications";
import { NotificationFilters, type NotificationFilterState } from "./NotificationFilter";
import { NotificationTable } from "./NotificationTable";

const DAY = 86_400_000;
const RANGE_MS = { today: DAY, "7d": 7 * DAY, "30d": 30 * DAY } as const;

const initialFilters: NotificationFilterState = { search: "", recordType: "all", dateRange: "any" };

export function NotificationsView({ notifications }: { notifications: readonly NotificationRecord[] }) {
  const [filters, setFilters] = useState(initialFilters);
  // Date.now() render ke andar call nahi kar sakte (React purity rule),
  // isliye lazy state mein rakha hai aur filter change par refresh hota hai.
 const [now, setNow] = useState(0);

useEffect(() => {
  setNow(Date.now());
}, []);
const handleFiltersChange = (next: NotificationFilterState) => {
  setNow(Date.now());
  setFilters(next);
};

  const visible = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return notifications.filter((n) => {
      if (q && !n.description.toLowerCase().includes(q)) return false;
      if (filters.recordType !== "all" && n.relatedRecord?.type !== filters.recordType) return false;
   if (
  filters.dateRange !== "any" &&
  now !== 0 &&
  now - new Date(n.createdAt).getTime() > RANGE_MS[filters.dateRange]
) return false;
      return true;
    });
  }, [notifications, filters, now]);

  const hasNone = notifications.length === 0;

  return (
    <SurfaceCard aria-labelledby="all-notifications">
      <SurfaceCardHeader
        title={<span id="all-notifications">All notifications</span>}
        aside={
          hasNone ? (
            <StatusChip icon={<Archive className="size-3.5" aria-hidden />}>Records not yet available</StatusChip>
          ) : undefined
        }
      />
      <NotificationFilters value={filters} onChange={handleFiltersChange} />

      {visible.length > 0 ? (
        <NotificationTable items={visible} />
      ) : (
        <div className="border-t border-border">
          <EmptyState
            icon={<Bell className="size-5" aria-hidden />}
            title={hasNone ? "Notifications are not yet available" : "No notifications match your filters"}
            description={
              hasNone
                ? "Available notifications will appear here. Select a notification to view its details or navigate to its related record."
                : "Try a different search term, record type or date range."
            }
          />
        </div>
      )}

      <SurfaceCardFooter>
        <PanelBottom className="size-3.5" aria-hidden />
        Notification details and record links appear when available.
      </SurfaceCardFooter>
    </SurfaceCard>
  );
}
