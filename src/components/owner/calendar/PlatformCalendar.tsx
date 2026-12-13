"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, CalendarX2, CheckCircle2, Download, LoaderCircle, Plus, RotateCcw, Ban } from "lucide-react";
import { nextRecordId, useBookingMeta } from "@/components/owner/bookings/use-booking-meta";
import { formatSlot } from "@/components/owner/bookings/use-bookings";
import { AgendaList } from "@/components/owner/calendar/AgendaList";
import { AppointmentInspector } from "@/components/owner/calendar/AppointmentInspector";
import { CalendarFilterBar, CalendarNavigation } from "@/components/owner/calendar/CalendarControls";
import { CALENDAR_TIMEZONE, CALENDAR_TODAY, DAY_START_HOUR, type CalendarEvent } from "@/components/owner/calendar/calendar-data";
import { buildCalendarCsv, formatLongDate, formatTimeRange, rangeLabel, shiftAnchor, weekDays } from "@/components/owner/calendar/calendar-utils";
import { EventFormDialog, type EventFormMode } from "@/components/owner/calendar/EventFormDialog";
import { MonthGrid } from "@/components/owner/calendar/MonthGrid";
import { TimeGrid } from "@/components/owner/calendar/TimeGrid";
import { matchesFilters, useCalendarEvents, useCalendarFilters, useCalendarView, type EventDraft } from "@/components/owner/calendar/use-calendar-state";
import { downloadCsv } from "@/components/owner/dashboard/export-report";
import { ownerProfile } from "@/config/owner-nav";
import { ConfirmModal } from "@/components/owner/shared/ConfirmModal";
import { cardClassName } from "@/components/owner/shared/Panel";
import type { IsoDate } from "@/lib/date-range";
import { useHydrated } from "@/lib/owner-storage";

type Toast = { tone: "success" | "info"; message: string };
type PendingConfirm = { type: "cancel" | "remove"; event: CalendarEvent } | null;

const actionClass =
  "flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-3.5 text-[13px] leading-[1.45] font-semibold text-foreground shadow-card transition hover:border-primary/40 hover:text-primary-strong";

/** Owner "Platform Calendar" (Figma 57:543) with its empty-week state (57:231). */
export function PlatformCalendar() {
  const hydrated = useHydrated();
  const { events, create, update, setStatus, remove } = useCalendarEvents();
  // Reschedules and cancellations made here also land in Booking & Calendar's history.
  const { meta, patchMeta } = useBookingMeta();
  const { view, anchor, selectedId, range, patch: patchView } = useCalendarView();
  const { filters, patch: patchFilters, reset: resetFilters, active: filtersActive } = useCalendarFilters();
  const [form, setForm] = useState<EventFormMode | null>(null);
  const [pending, setPending] = useState<PendingConfirm>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => events.filter((event) => matchesFilters(event, filters)), [events, filters]);
  const visible = useMemo(
    () => filtered.filter((event) => event.date >= range.from && event.date <= range.to),
    [filtered, range],
  );
  const selected = events.find((event) => event.id === selectedId) ?? null;
  const dayEvents = useMemo(() => filtered.filter((event) => event.date === anchor), [filtered, anchor]);

  const select = useCallback(
    (id: string) => {
      const event = events.find((item) => item.id === id);
      patchView({ selectedId: id, ...(event && view !== "Month" && view !== "Day" ? { anchor: event.date } : {}) });
    },
    [events, patchView, view],
  );
  const openDay = useCallback((date: IsoDate) => patchView({ view: "Day", anchor: date }), [patchView]);
  const closeForm = useCallback(() => setForm(null), []);

  const submitForm = (draft: EventDraft) => {
    if (!form) return;
    if (form.type === "create") {
      const created = create(draft);
      patchView({ selectedId: created.id, anchor: created.date });
      setToast({
        tone: "success",
        message:
          created.kind === "block"
            ? `Time blocked for ${created.professional} · ${formatLongDate(created.date)}, ${formatTimeRange(created)}`
            : `${created.id} scheduled · ${created.service} with ${created.client}, ${formatLongDate(created.date)}`,
      });
    } else {
      const { event } = form;
      update(event.id, { date: draft.date, start: draft.start, duration: draft.duration, status: draft.status }, `Moved to ${formatSlot(draft)} (from ${formatSlot(event)})`);
      if (event.kind === "session") {
        const from = { date: event.date, start: event.start, duration: event.duration };
        const to = { date: draft.date, start: draft.start, duration: draft.duration };
        patchMeta(event.id, (current) => ({
          ...current,
          changes: [
            ...current.changes,
            { id: nextRecordId(meta, "RS"), at: new Date().toISOString(), role: "Owner", actor: ownerProfile.name, source: "Platform Calendar", from, to, reason: "Rescheduled from the Platform Calendar" },
          ],
        }));
      }
      patchView({ selectedId: event.id, anchor: draft.date });
      setToast({ tone: "success", message: `${event.id} moved to ${formatLongDate(draft.date)}, ${formatTimeRange(draft)}` });
    }
    setForm(null);
  };

  const confirmEvent = (event: CalendarEvent) => {
    setStatus(event.id, "Confirmed");
    if (event.status === "Cancelled") patchMeta(event.id, (current) => ({ ...current, cancellation: undefined }));
    setToast({ tone: "success", message: event.status === "Cancelled" ? `${event.id} restored and confirmed` : `${event.id} confirmed` });
  };

  const runPending = () => {
    if (!pending) return;
    if (pending.type === "cancel") {
      setStatus(pending.event.id, "Cancelled");
      const at = new Date().toISOString();
      patchMeta(pending.event.id, (current) => ({
        ...current,
        cancellation: {
          id: nextRecordId(meta, "CAN"),
          at,
          role: "Owner",
          actor: ownerProfile.name,
          source: "Platform Calendar",
          category: "Other",
          reason: "Cancelled from the Platform Calendar",
          refundedAt: new Date(Date.parse(at) + 120000).toISOString(),
        },
      }));
      setToast({ tone: "info", message: `${pending.event.id} cancelled · ${pending.event.client} and ${pending.event.professional} will be notified` });
    } else {
      remove(pending.event.id);
      patchView({ selectedId: null });
      setToast({ tone: "info", message: `Time block removed from ${pending.event.professional}'s calendar` });
    }
    setPending(null);
  };

  const exportSchedule = () => {
    if (visible.length === 0) {
      setToast({ tone: "info", message: "Nothing to export for this range and filters" });
      return;
    }
    const fileName = `mypaydesk-calendar_${range.from}_${range.to}.csv`;
    downloadCsv(fileName, buildCalendarCsv([...visible].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)));
    setToast({ tone: "success", message: `Schedule exported · ${fileName}` });
  };

  const openCreate = (kind: "session" | "block", date: IsoDate = anchor, start = DAY_START_HOUR * 60) =>
    setForm({ type: "create", kind, date, start });

  const sessionsShown = visible.filter((event) => event.kind === "session");
  const prosShown = new Set(visible.map((event) => event.professional)).size;
  const unit = view === "Day" ? "day" : view === "Month" ? "month" : "week";

  const emptyState = (
    <div className="pointer-events-auto flex max-w-[490px] flex-col items-center rounded-2xl bg-background/90 px-8 py-8 text-center shadow-card backdrop-blur-sm">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        {filtersActive ? <CalendarX2 className="size-[23px]" aria-hidden /> : <CalendarDays className="size-[23px]" aria-hidden />}
      </span>
      <p className="mt-4 text-[17px] leading-[1.45] font-semibold text-foreground">
        {filtersActive ? "No appointments match these filters" : `No appointments this ${unit}`}
      </p>
      <p className="mt-1 text-[12px] leading-[1.45] text-muted-foreground">
        {filtersActive
          ? "Try another professional, service or status, or clear the filters to see the full platform calendar."
          : `There are no bookings or time blocks across the platform for ${rangeLabel(view, anchor)}. Schedule a session or move to another ${unit}.`}
      </p>
      <button
        type="button"
        onClick={filtersActive ? resetFilters : () => openCreate("session")}
        className="mt-5 flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-[13px] font-semibold text-white hover:bg-primary-strong"
      >
        {filtersActive ? <RotateCcw className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
        {filtersActive ? "Reset filters" : "Schedule session"}
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Figma "Page heading" (57:644) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl leading-[1.45] sm:text-[28px] font-semibold tracking-tight text-foreground">Platform calendar</h1>
          <p className="mt-1.5 text-xs leading-[1.45] text-muted-foreground">
            Every booking and time block across MyPayDesk professionals. Select an appointment to review, confirm, reschedule or cancel it.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={() => openCreate("block")} className={actionClass}>
            <Ban className="size-4" aria-hidden />
            Block time
          </button>
          <button type="button" onClick={() => openCreate("session")} className={actionClass}>
            <CalendarDays className="size-4" aria-hidden />
            Schedule session
          </button>
          <button type="button" onClick={exportSchedule} className={actionClass}>
            <Download className="size-4" aria-hidden />
            Export schedule
          </button>
        </div>
      </div>

      {/* Figma "Calendar scope" (57:657) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-[5px] rounded-[5px] bg-primary-soft px-2 py-1 text-[11px] leading-[1.45] font-semibold text-primary">
            <span className="size-[5px] rounded-full bg-primary" aria-hidden />
            Platform-wide
          </span>
          <span className="text-xs leading-[1.45] text-[#4b5468]">All professionals · all clients · owner access</span>
        </div>
        <span className="text-[11px] leading-[1.45] text-muted-foreground">Times shown in {CALENDAR_TIMEZONE}</span>
      </div>

      {/* Figma "Calendar controls" (57:664) */}
      <div className="space-y-4">
        <CalendarNavigation
          view={view}
          anchor={anchor}
          onToday={() => patchView({ anchor: CALENDAR_TODAY })}
          onStep={(direction) => patchView({ anchor: shiftAnchor(view, anchor, direction) })}
          onJump={(date) => patchView({ anchor: date })}
          onView={(next) => patchView({ view: next })}
        />
        <CalendarFilterBar filters={filters} active={filtersActive} onChange={patchFilters} onReset={resetFilters} />
      </div>

      {/* Figma "Calendar and appointment detail" (57:717) */}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_288px]">
        <section aria-label={`${view} view, ${rangeLabel(view, anchor)}`} className={`overflow-hidden ${cardClassName}`}>
          {!hydrated ? (
            <div className="flex h-[794px] flex-col items-center justify-center gap-3 text-muted-foreground">
              <LoaderCircle className="size-6 animate-spin" aria-hidden />
              <p className="text-sm">Loading calendar…</p>
            </div>
          ) : view === "Month" ? (
            <MonthGrid anchor={anchor} events={visible} selectedId={selectedId} onSelect={select} onPickDay={openDay} />
          ) : view === "List" ? (
            visible.length ? (
              <AgendaList events={visible} selectedId={selectedId} onSelect={select} />
            ) : (
              <div className="flex min-h-[420px] items-center justify-center p-6">{emptyState}</div>
            )
          ) : (
            <TimeGrid
              days={view === "Day" ? [anchor] : weekDays(anchor)}
              events={visible}
              focusDate={anchor}
              selectedId={selectedId}
              onSelect={select}
              onPickDay={openDay}
              onCreateAt={(date, start) => openCreate("session", date, start)}
              overlay={visible.length === 0 ? emptyState : undefined}
            />
          )}

          {/* Figma "Calendar footer" (57:938) */}
          <div className="flex h-[39px] items-center justify-between border-t border-border px-5 text-[9px] leading-[1.45] text-muted-foreground">
            <span>
              {sessionsShown.length} {sessionsShown.length === 1 ? "appointment" : "appointments"} across {prosShown}{" "}
              {prosShown === 1 ? "professional" : "professionals"}
              {filtersActive ? " · filtered" : ""} · click an empty slot to schedule
            </span>
            <span>{rangeLabel(view, anchor)}</span>
          </div>
        </section>

        <AppointmentInspector
          event={hydrated ? selected : null}
          focusDate={anchor}
          dayEvents={dayEvents}
          onConfirm={confirmEvent}
          onReschedule={(event) => setForm({ type: "reschedule", event })}
          onCancel={(event) => setPending({ type: "cancel", event })}
          onRemoveBlock={(event) => setPending({ type: "remove", event })}
          onOpenDay={openDay}
        />
      </div>

      {form && <EventFormDialog key={form.type === "reschedule" ? form.event.id : "create"} mode={form} events={events} onCancel={closeForm} onSubmit={submitForm} />}

      <ConfirmModal
        open={pending !== null}
        title={pending?.type === "remove" ? "Remove this time block?" : `Cancel ${pending?.event.id ?? "booking"}?`}
        description={
          pending?.type === "remove"
            ? `${pending.event.professional} will be bookable again on ${formatLongDate(pending.event.date)}, ${formatTimeRange(pending.event)}.`
            : pending
              ? `${pending.event.service} with ${pending.event.client} on ${formatLongDate(pending.event.date)}, ${formatTimeRange(pending.event)}. The slot is released; refunds are handled in Payments & Refunds.`
              : undefined
        }
        confirmLabel={pending?.type === "remove" ? "Remove block" : "Cancel booking"}
        cancelLabel={pending?.type === "remove" ? "Keep block" : "Keep booking"}
        tone="danger"
        onConfirm={runPending}
        onCancel={() => setPending(null)}
      />

      {toast && (
        <div role="status" className="fixed right-4 bottom-4 left-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 flex max-w-md items-center gap-2 rounded-lg bg-foreground px-4 py-3 text-xs text-white shadow-lg">
          <CheckCircle2 className={`size-4 shrink-0 ${toast.tone === "success" ? "text-emerald-400" : "text-violet-300"}`} aria-hidden />
          {toast.message}
        </div>
      )}
    </div>
  );
}
