"use client";

import Link from "next/link";
import {
  Ban,
  CalendarClock,
  CalendarDays,
  CalendarSearch,
  CheckCircle2,
  Clock,
  Globe,
  Trash2,
  Video,
  MapPin,
  XCircle,
} from "lucide-react";
import { CALENDAR_TODAY, findPerson, type CalendarEvent } from "@/components/owner/calendar/calendar-data";
import { formatLongDate, formatTime, formatTimeRange, formatWeekday, formatMonthDay, initials, statusStyles } from "@/components/owner/calendar/calendar-utils";
import { clientHref, professionalHref } from "@/components/owner/layout/search-index";
import { cardClassName, Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import type { IsoDate } from "@/lib/date-range";

interface AppointmentInspectorProps {
  event: CalendarEvent | null;
  focusDate: IsoDate;
  /** Filtered events of `focusDate`. */
  dayEvents: readonly CalendarEvent[];
  onConfirm: (event: CalendarEvent) => void;
  onReschedule: (event: CalendarEvent) => void;
  onCancel: (event: CalendarEvent) => void;
  onRemoveBlock: (event: CalendarEvent) => void;
  onOpenDay: (date: IsoDate) => void;
}

/** Figma "Appointment inspector" (57:941): details, owner scope note, selected day summary. */
export function AppointmentInspector({
  event,
  focusDate,
  dayEvents,
  onConfirm,
  onReschedule,
  onCancel,
  onRemoveBlock,
  onOpenDay,
}: AppointmentInspectorProps) {
  return (
    <aside className="flex flex-col gap-4" aria-label="Appointment inspector">
      <Panel title="Appointment details">
        {event ? <SelectedEvent event={event} {...{ onConfirm, onReschedule, onCancel, onRemoveBlock }} /> : <NoSelection />}
      </Panel>

      <section className={`${cardClassName} p-5`}>
        <h2 className="flex items-center gap-2 text-[12px] leading-[1.45] font-semibold text-foreground">
          <Globe className="size-4 text-primary" aria-hidden />
          Platform-wide calendar
        </h2>
        <p className="mt-2 text-[11px] leading-[1.45] text-muted-foreground">
          You&apos;re seeing every professional&apos;s bookings. Changes made here update the booking for the professional and
          client. In demo mode they&apos;re saved in this browser only.
        </p>
      </section>

      <DaySummary date={focusDate} events={dayEvents} onOpenDay={onOpenDay} />
    </aside>
  );
}

function NoSelection() {
  return (
    <div className="flex flex-col items-center px-8 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <CalendarSearch className="size-[23px]" aria-hidden />
      </span>
      <p className="mt-4 text-[15px] leading-[1.45] font-semibold text-foreground">No appointment selected</p>
      <p className="mt-1 text-[12px] leading-[1.45] text-muted-foreground">
        Select an appointment in the calendar to see its booking, participants and available actions.
      </p>
    </div>
  );
}

function SelectedEvent({
  event,
  onConfirm,
  onReschedule,
  onCancel,
  onRemoveBlock,
}: { event: CalendarEvent } & Pick<AppointmentInspectorProps, "onConfirm" | "onReschedule" | "onCancel" | "onRemoveBlock">) {
  const isBlock = event.kind === "block";
  const lastChange = event.history?.at(-1);
  const ModeIcon = event.mode === "In person" ? MapPin : Video;

  return (
    <div className="space-y-5 p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] leading-[1.45] font-semibold text-muted-foreground">{event.id}</span>
          {isBlock ? <StatusPill tone="neutral">Blocked</StatusPill> : <StatusPill tone={statusStyles[event.status].pill}>{event.status}</StatusPill>}
        </div>
        <p className={`mt-2 text-[20px] leading-[1.45] font-semibold text-foreground ${event.status === "Cancelled" ? "line-through opacity-70" : ""}`}>
          {isBlock ? event.note || "Time blocked" : event.service}
        </p>
        <p className="flex items-center gap-1.5 text-[11px] leading-[1.45] text-muted-foreground">
          {isBlock ? (
            <>
              <Ban className="size-3.5" aria-hidden /> Unavailable for bookings · {event.duration} min
            </>
          ) : (
            <>
              <ModeIcon className="size-3.5" aria-hidden /> {event.duration} min · {event.mode}
            </>
          )}
        </p>
      </div>

      <div className="space-y-2 border-y border-border/80 py-4 text-[11px] leading-[1.45] text-foreground">
        <p className="flex items-center gap-2">
          <CalendarDays className="size-[15px] text-muted-foreground" aria-hidden />
          {formatLongDate(event.date)}
        </p>
        <p className="flex items-center gap-2">
          <Clock className="size-[15px] text-muted-foreground" aria-hidden />
          {formatTimeRange(event)} ET
        </p>
      </div>

      <div className="space-y-4">
        <Participant role="Professional" name={event.professional} href={professionalHref(event.professional)} />
        {event.client && <Participant role="Client" name={event.client} href={clientHref(event.client)} />}
      </div>

      {lastChange && (
        <p className="rounded-lg bg-surface px-3 py-2 text-[10px] leading-[1.45] text-muted-foreground">
          Last change: {lastChange.action} ·{" "}
          {new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(lastChange.at))}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {isBlock ? (
          <>
            <ActionButton onClick={() => onReschedule(event)} icon={<CalendarClock className="size-3.5" aria-hidden />}>
              Move block
            </ActionButton>
            <ActionButton tone="danger" onClick={() => onRemoveBlock(event)} icon={<Trash2 className="size-3.5" aria-hidden />}>
              Remove block
            </ActionButton>
            <Link
              href={`${professionalHref(event.professional)}/calendar`}
              className="w-full pt-1 text-center text-[11px] font-semibold text-primary hover:underline"
            >
              Open {event.professional}&apos;s calendar
            </Link>
          </>
        ) : (
          <>
            {(event.status === "Pending" || event.status === "Rescheduled") && (
              <ActionButton tone="primary" onClick={() => onConfirm(event)} icon={<CheckCircle2 className="size-3.5" aria-hidden />}>
                Confirm
              </ActionButton>
            )}
            {event.status !== "Cancelled" && (
              <>
                <ActionButton onClick={() => onReschedule(event)} icon={<CalendarClock className="size-3.5" aria-hidden />}>
                  Reschedule
                </ActionButton>
                <ActionButton tone="danger" onClick={() => onCancel(event)} icon={<XCircle className="size-3.5" aria-hidden />}>
                  Cancel
                </ActionButton>
              </>
            )}
            {event.status === "Cancelled" && (
              <ActionButton tone="primary" onClick={() => onConfirm(event)} icon={<CheckCircle2 className="size-3.5" aria-hidden />}>
                Restore booking
              </ActionButton>
            )}
            <Link
              href={`/owner/bookings/${event.id}`}
              className="w-full rounded-lg border border-border py-2 text-center text-[12px] font-semibold text-primary hover:border-primary/40 hover:bg-primary-soft/40"
            >
              View booking details
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

function Participant({ role, name, href }: { role: string; name: string; href: string }) {
  const person = findPerson(name);
  return (
    <div>
      <p className="mb-1.5 text-[10px] leading-[1.35] font-semibold tracking-wide text-muted-foreground uppercase">{role}</p>
      <Link href={href} className="group flex items-center gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary-strong">
          {initials(name)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[12px] leading-[1.45] font-semibold text-foreground group-hover:text-primary">{name}</span>
          <span className="block truncate text-[10px] leading-[1.35] text-muted-foreground">{person?.email ?? role}</span>
        </span>
      </Link>
    </div>
  );
}

function ActionButton({
  tone = "default",
  icon,
  onClick,
  children,
}: {
  tone?: "default" | "primary" | "danger";
  icon: React.ReactNode;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const tones = {
    default: "border border-border bg-background text-foreground hover:border-primary/40 hover:text-primary-strong",
    primary: "bg-primary text-white hover:bg-primary-strong",
    danger: "border border-danger/30 bg-background text-danger hover:bg-danger-soft",
  } as const;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-semibold whitespace-nowrap transition ${tones[tone]}`}
    >
      {icon}
      {children}
    </button>
  );
}

function DaySummary({ date, events, onOpenDay }: { date: IsoDate; events: readonly CalendarEvent[]; onOpenDay: (date: IsoDate) => void }) {
  const sessions = events.filter((event) => event.kind === "session");
  const count = (status: CalendarEvent["status"]) => sessions.filter((event) => event.status === status).length;
  const blocks = events.length - sessions.length;
  const professionalsBusy = new Set(sessions.filter((event) => event.status !== "Cancelled").map((event) => event.professional)).size;
  const first = [...sessions].filter((event) => event.status !== "Cancelled").sort((a, b) => a.start - b.start)[0];

  return (
    <section className={`${cardClassName} p-5`}>
      <h2 className="text-[12px] leading-[1.45] font-semibold text-foreground">
        {formatWeekday(date)}, {formatMonthDay(date)}
        {date === CALENDAR_TODAY && <span className="ml-2 rounded bg-primary px-1.5 py-px text-[9px] text-white">Today</span>}
      </h2>
      <p className="mt-1 text-[11px] leading-[1.45] text-foreground">
        {sessions.length} {sessions.length === 1 ? "appointment" : "appointments"} · {count("Confirmed")} confirmed · {count("Pending")} pending
      </p>
      <p className="mt-1 text-[10px] leading-[1.45] text-muted-foreground">
        {sessions.length === 0
          ? "Nothing scheduled for this day with the current filters."
          : `${professionalsBusy} ${professionalsBusy === 1 ? "professional" : "professionals"} booked${first ? ` · first session at ${formatTime(first.start)}` : ""}${
              count("Rescheduled") ? ` · ${count("Rescheduled")} rescheduled` : ""
            }${count("Cancelled") ? ` · ${count("Cancelled")} cancelled` : ""}${blocks ? ` · ${blocks} time ${blocks === 1 ? "block" : "blocks"}` : ""}.`}
      </p>
      <button type="button" onClick={() => onOpenDay(date)} className="mt-3 text-[11px] leading-[1.45] font-semibold text-primary hover:underline">
        View day schedule →
      </button>
    </section>
  );
}
