"use client";

import type { ReactNode } from "react";
import { CalendarCheck, CalendarClock, CalendarPlus, CalendarX, CreditCard, Lock, NotebookPen, ShieldAlert, UserPlus } from "lucide-react";
import type { CalendarStatus } from "@/components/owner/calendar/calendar-data";
import { statusStyles } from "@/components/owner/calendar/calendar-utils";
import type { TimelineItem } from "@/components/owner/clients/use-clients";
import type { PaymentStatus } from "@/components/owner/professionals/use-professionals";
import { StatusPill, type PillTone } from "@/components/owner/shared/StatusPill";

export const paymentTone: Record<PaymentStatus, PillTone> = { Paid: "success", Pending: "warning", Refunded: "neutral", Failed: "danger" };

export function BookingStatusPill({ status }: { status: CalendarStatus }) {
  return <StatusPill tone={statusStyles[status].pill}>{status}</StatusPill>;
}

export function TableHead({ columns }: { columns: readonly { label: ReactNode; className?: string }[] }) {
  return (
    <thead>
      <tr className="h-[38px] border-b border-border/80 bg-surface/60 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
        {columns.map((column, index) => (
          <th key={index} className={`font-semibold ${index === 0 ? "pl-5" : ""} ${index === columns.length - 1 ? "pr-5" : ""} ${column.className ?? ""}`}>
            {column.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

/** Section heading used by the tab frames: title + description on the left, actions on the right. */
export function TabHeading({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-[20px] leading-[1.45] font-semibold text-foreground">{title}</h2>
        <p className="text-xs leading-[1.45] text-muted-foreground">{description}</p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

const timelineIcons = {
  "calendar-plus": CalendarPlus,
  "calendar-check": CalendarCheck,
  "calendar-clock": CalendarClock,
  "calendar-x": CalendarX,
  "credit-card": CreditCard,
  "user-plus": UserPlus,
  shield: ShieldAlert,
  note: NotebookPen,
  lock: Lock,
} as const;

export function TimelineIcon({ icon }: { icon: TimelineItem["icon"] }) {
  const Icon = timelineIcons[icon];
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary ring-4 ring-background">
      <Icon className="size-4" aria-hidden />
    </span>
  );
}

const csvEscape = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export function toCsv(header: readonly string[], rows: readonly (readonly (string | number)[])[]) {
  return [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
}
