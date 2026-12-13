"use client";

import Link from "next/link";
import { CalendarCheck, Layers, Phone, PlugZap, Wallet } from "lucide-react";
import { formatLongDate, formatTimeRange, statusStyles } from "@/components/owner/calendar/calendar-utils";
import { plans, statusTone } from "@/components/owner/professionals/professionals-data";
import { useProfessional } from "@/components/owner/professionals/ProfessionalDetail";
import { FieldRows, MetricTile, formatDate, formatDateTime } from "@/components/owner/professionals/ui";
import { clientHref } from "@/components/owner/layout/search-index";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { formatUsd } from "@/lib/currency";

const number = new Intl.NumberFormat("en-US");

/** Figma "Professional Details — Overview" (57:6590). */
export function OverviewTab() {
  const { record, stats, base } = useProfessional();
  const activeServices = record.services.filter((service) => service.active);
  const connected = record.integrations.filter((item) => item.connected).length;
  const next = stats.upcoming.slice(0, 2);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Total bookings" value={number.format(stats.totalBookings)} context={`${stats.upcoming.length} upcoming on the platform calendar`} icon={<CalendarCheck className="size-4" aria-hidden />} />
        <MetricTile label="Payments processed" value={formatUsd(stats.processed)} context="Client payments through MyPayDesk, lifetime" icon={<Wallet className="size-4" aria-hidden />} />
        <MetricTile
          label="Active event types"
          value={activeServices.length}
          context={`${record.services.length - activeServices.length} paused · plan allows ${plans[record.plan].eventTypes}`}
          icon={<Layers className="size-4" aria-hidden />}
        />
        <MetricTile label="Connected platforms" value={`${connected}/${record.integrations.length}`} context="Meeting and calendar integrations" icon={<PlugZap className="size-4" aria-hidden />} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Professional information">
          <FieldRows
            rows={[
              { label: "Full name", value: record.name },
              { label: "Business", value: record.businessName },
              { label: "Specialty", value: record.specialty },
              { label: "Services", value: record.services.map((service) => `${service.name} (${formatUsd(service.price)})`).join(", ") || "None yet" },
              { label: "Location", value: record.location },
              { label: "Timezone", value: record.timezone },
            ]}
          />
         <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-3">
            <div className="min-w-0 text-[12px] leading-[1.45]">
              <p className="text-muted-foreground">Email &amp; phone</p>
              <p className="truncate font-medium text-foreground">
                {record.email} · {record.phone}
              </p>
            </div>
            {/^\+?[\d\s().-]{7,}$/.test(record.phone) ? (
              <a
                href={`tel:${record.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-primary px-4 text-[12px] font-semibold text-white hover:bg-primary-strong"
              >
                <Phone className="size-4" aria-hidden />
                Call now
              </a>
            ) : null}
          </div>
        </Panel>

        <Panel title="Account summary">
          <FieldRows
            rows={[
              { label: "Account status", value: <StatusPill tone={statusTone[record.status]}>{record.status}</StatusPill> },
              { label: "Verification", value: record.status === "Pending verification" ? "Documents awaiting review" : "Identity & business verified" },
              { label: "Plan", value: `${record.plan} · ${formatUsd(plans[record.plan].price)}/month` },
              { label: "Member since", value: formatDate(record.joinedAt) },
              { label: "Last active", value: `${formatDateTime(record.lastActiveAt)} ET` },
              { label: "Client rating", value: record.rating === null ? "No reviews yet" : `${record.rating.toFixed(1)} / 5` },
            ]}
          />
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Next bookings" aside={{ label: "View all bookings", href: `${base}/bookings` }}>
          {next.length === 0 ? (
            <p className="px-5 py-8 text-center text-[12px] text-muted-foreground">No upcoming bookings on the platform calendar.</p>
          ) : (
            <ul className="divide-y divide-border/70">
              {next.map((event) => (
                <li key={event.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <Link href={`/owner/bookings/${event.id}`} className="block truncate text-[13px] leading-[1.45] font-semibold text-foreground hover:text-primary">
                      {event.service} · {event.id}
                    </Link>
                    <p className="truncate text-[11px] leading-[1.45] text-muted-foreground">
                      with{" "}
                      <Link href={clientHref(event.client ?? "")} className="hover:text-primary hover:underline">
                        {event.client}
                      </Link>{" "}
                      · {event.mode}
                    </p>
                    <p className="text-[11px] leading-[1.45] text-[#4b5468]">
                      {formatLongDate(event.date)} · {formatTimeRange(event)} ET
                    </p>
                  </div>
                  <StatusPill tone={statusStyles[event.status].pill}>{event.status}</StatusPill>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent account activity" aside={{ label: "Full history", href: `${base}/activity` }}>
          <ul className="divide-y divide-border/70">
            {record.activity.slice(0, 2).map((item) => (
              <li key={item.at + item.title} className="px-5 py-3.5">
                <p className="text-[13px] leading-[1.45] font-semibold text-foreground">{item.title}</p>
                <p className="text-[11px] leading-[1.45] text-muted-foreground">{item.detail}</p>
              </li>
            ))}
          </ul>
          <p className="border-t border-border px-5 py-3 text-[10px] leading-[1.45] text-muted-foreground">
            Last change {formatDateTime(record.activity[0]?.at ?? record.lastActiveAt)} ET · {record.activity.length} events logged
          </p>
        </Panel>
      </div>
    </div>
  );
}
