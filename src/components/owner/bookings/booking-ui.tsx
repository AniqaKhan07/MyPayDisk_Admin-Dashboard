"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  CalendarX,
  CircleCheck,
  CreditCard,
  Lock,
  Mail,
  NotebookPen,
  PencilLine,
  RotateCcw,
} from "lucide-react";
import type { BookingStatus } from "@/components/owner/bookings/bookings-data";
import type { AuditItem } from "@/components/owner/bookings/use-bookings";
import { formatDateTime } from "@/components/owner/professionals/ui";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill, type PillTone } from "@/components/owner/shared/StatusPill";

/** Building blocks shared by the Booking & Calendar frames (Figma 57:8125 … 57:7100). */

export const bookingStatusTone: Record<BookingStatus, PillTone> = {
  Confirmed: "lavender",
  Pending: "neutral",
  Rescheduled: "info",
  Completed: "success",
  Cancelled: "neutral",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <StatusPill tone={bookingStatusTone[status]}>{status}</StatusPill>;
}

/** Figma "Authority notice": lock icon, title + explanation, access label on the right. */
export function AuthorityNotice({ title, level, icon, children }: { title: string; level: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-primary/15 bg-primary-soft/70 px-4 py-3.5">
      <span className="shrink-0 text-[#4b5468]">{icon ?? <Lock className="size-[18px]" aria-hidden />}</span>
     <div className="min-w-[12rem] flex-1">
        <p className="text-[13px] leading-[1.45] font-semibold text-foreground">{title}</p>
        <p className="text-[12px] leading-[1.45] text-[#4b5468]">{children}</p>
      </div>
      <span className="shrink-0 text-[12px] leading-[1.45] font-semibold text-primary-strong">{level}</span>
    </div>
  );
}

/** Figma white detail card: 20px title, content below. */
export function InfoCard({ title, aside, className = "", children }: { title: string; aside?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`p-6 ${cardClassName} ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <h2 className="text-[18px] leading-[1.45] font-semibold text-foreground">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** Two-column label / value grid ("Booking reference / BK-1071"). */
export function InfoGrid({ rows, columns = 2 }: { rows: readonly { label: string; value: ReactNode }[]; columns?: 2 | 4 }) {
  return (
    <dl className={`grid gap-x-6 gap-y-4 ${columns === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2"}`}>
      {rows.map((row) => (
        <div key={row.label} className="min-w-0">
          <dt className="text-[12px] leading-[1.45] text-muted-foreground">{row.label}</dt>
          <dd className="mt-0.5 text-[13px] leading-[1.45] font-medium break-words text-foreground">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Figma "Professional Details →" style link. */
export function ArrowLink({ href, children, onClick }: { href: string; children: ReactNode; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="inline-flex items-center gap-1 text-[13px] leading-[1.45] font-semibold text-primary hover:underline">
      {children}
      <ArrowRight className="size-3.5" aria-hidden />
    </Link>
  );
}

const auditIcons = {
  created: CalendarPlus,
  payment: CreditCard,
  refund: RotateCcw,
  reschedule: CalendarClock,
  confirmed: CalendarCheck,
  cancelled: CalendarX,
  mail: Mail,
  note: NotebookPen,
  edit: PencilLine,
} as const;

/** Figma "Change audit" / "Cancellation audit" / "Refund audit" rows. */
export function AuditList({ items, empty = "No activity recorded yet." }: { items: readonly AuditItem[]; empty?: string }) {
  if (items.length === 0) return <p className="text-[12px] text-muted-foreground">{empty}</p>;
  return (
    <ol className="space-y-4">
      {items.map((item, index) => {
        const Icon = auditIcons[item.icon];
        return (
          <li key={`${item.at}-${index}`} className="flex flex-wrap items-start gap-x-3 gap-y-1">
            <Icon className="mt-0.5 size-[18px] shrink-0 text-[#4b5468]" aria-hidden />
           <div className="min-w-[12rem] flex-1">
              <p className="text-[13px] leading-[1.45] font-semibold text-foreground">{item.title}</p>
              <p className="text-[12px] leading-[1.45] break-words text-muted-foreground">{item.detail}</p>
            </div>
            <time dateTime={item.at} className="shrink-0 text-[12px] leading-[1.45] text-muted-foreground max-sm:pl-[30px]">
              {formatDateTime(item.at)}
            </time>
          </li>
        );
      })}
    </ol>
  );
}

/** Empty state inside a tab ("This booking has not been cancelled"). */
export function TabEmpty({ icon, title, children, action }: { icon?: ReactNode; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className={`flex flex-col items-center px-6 py-14 text-center ${cardClassName}`}>
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">{icon ?? <CircleCheck className="size-6" aria-hidden />}</span>
      <h2 className="mt-4 text-[16px] leading-[1.45] font-semibold text-foreground">{title}</h2>
      <p className="mt-1 max-w-lg text-[12px] leading-[1.45] text-muted-foreground">{children}</p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </section>
  );
}
