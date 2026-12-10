"use client";

import { ArrowRight, CalendarClock, Lock } from "lucide-react";
import { useBooking } from "@/components/owner/bookings/BookingDetail";
import { ArrowLink, AuditList, InfoCard, InfoGrid, TabEmpty } from "@/components/owner/bookings/booking-ui";
import type { BookingChange, BookingSlot } from "@/components/owner/bookings/bookings-data";
import { formatSlotDate, type BookingView } from "@/components/owner/bookings/use-bookings";
import { formatTimeRange } from "@/components/owner/calendar/calendar-utils";
import { actionClass, formatDateTime } from "@/components/owner/professionals/ui";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { clientLink, professionalLink, refundLink, transactionLink } from "@/components/owner/bookings/tabs/shared";
import { formatUsd } from "@/lib/currency";

function SlotPanel({ label, slot, location, current }: { label: string; slot: BookingSlot; location: string; current?: boolean }) {
  return (
    <div className={`flex-1 rounded-xl p-5 ${current ? "bg-primary-soft/80 ring-1 ring-primary/20" : "bg-surface/80"}`}>
      <div className="flex items-center justify-between gap-2">
        <p className={`text-[13px] leading-[1.45] ${current ? "font-semibold text-primary" : "text-[#4b5468]"}`}>{label}</p>
        {current && <StatusPill tone="primary">Current</StatusPill>}
      </div>
      <p className="mt-3 text-[22px] leading-[1.3] font-semibold text-foreground">{formatSlotDate(slot.date)}</p>
      <p className="mt-2 text-[13px] text-foreground">{formatTimeRange(slot)} EDT</p>
      <dl className="mt-4 grid grid-cols-2 gap-4 text-[12px] leading-[1.45]">
        <div>
          <dt className="text-muted-foreground">Duration</dt>
          <dd className="mt-0.5 text-[13px] font-medium text-foreground">{slot.duration} minutes</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Location</dt>
          <dd className="mt-0.5 text-[13px] font-medium text-foreground">{location}</dd>
        </div>
      </dl>
    </div>
  );
}

function ChangeCard({ change, view, current }: { change: BookingChange; view: BookingView; current: boolean }) {
  const durationChanged = change.from.duration !== change.to.duration;
  return (
    <article className={`space-y-5 p-6 ${cardClassName}`}>
      <div className="flex flex-wrap items-start gap-3">
        <CalendarClock className="mt-0.5 size-[18px] shrink-0 text-primary" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] leading-[1.45] font-semibold text-foreground">
            Rescheduled by {change.actor} · {change.role}
          </p>
          <p className="text-[12px] leading-[1.45] text-muted-foreground">
            {change.id} · {change.source} · {formatDateTime(change.at)} ET
          </p>
        </div>
        <StatusPill tone="primary">{current ? "Applied" : "Superseded"}</StatusPill>
      </div>

      <div className="flex flex-col items-stretch gap-4 md:flex-row md:items-center">
        <SlotPanel label="Previous schedule" slot={change.from} location={view.location} />
        <ArrowRight className="mx-auto size-5 shrink-0 rotate-90 text-primary md:rotate-0" aria-hidden />
        <SlotPanel label="Updated schedule" slot={change.to} location={view.location} current={current} />
      </div>

      <InfoGrid
        rows={[
          { label: "Professional", value: `${view.event.professional} · Unchanged` },
          { label: "Appointment type", value: `${view.service} · ${durationChanged ? `${change.from.duration} → ${change.to.duration} min` : "Unchanged"}` },
          { label: "Payment impact", value: `${formatUsd(view.price)} ${view.payment.status === "Refunded" ? "paid" : view.payment.status.toLowerCase()} · No adjustment` },
          { label: "Reason", value: change.reason },
        ]}
      />
      <p className="text-[13px] leading-[1.45] text-[#4b5468]">
        {change.role === "Client"
          ? "The client selected the new appointment time."
          : change.role === "Professional"
            ? "The professional moved the appointment and the client was notified."
            : "The platform owner moved the appointment; both parties were notified."}{" "}
        Historical records are read-only.
      </p>
    </article>
  );
}

/** Figma "Booking Reschedule History" (57:7637). */
export function BookingReschedulesTab() {
  const { view, base, openDialog } = useBooking();
  const changes = [...view.changes].reverse();
  const audit = view.audit.filter((item) => item.icon === "reschedule" || (item.icon === "mail" && item.title === "Confirmation sent"));
  const rescheduleButton = (
    <button type="button" onClick={() => openDialog("reschedule")} disabled={view.readOnly} className={actionClass}>
      {view.readOnly ? <Lock className="size-4" aria-hidden /> : <CalendarClock className="size-4" aria-hidden />}
      Reschedule booking
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[20px] leading-[1.45] font-semibold text-foreground">Schedule changes</h2>
          <p className="text-[13px] leading-[1.45] text-muted-foreground">
            {changes.length === 0 ? "No recorded changes" : changes.length === 1 ? "One recorded change" : `${changes.length} recorded changes`} · Historical activity is read-only.
          </p>
        </div>
        {rescheduleButton}
      </div>

      {changes.length === 0 ? (
        <TabEmpty icon={<CalendarClock className="size-6" aria-hidden />} title="No schedule changes" action={!view.readOnly && rescheduleButton}>
          {view.event.status === "Rescheduled"
            ? "This booking was marked rescheduled before change tracking, so the previous slot was not recorded."
            : view.readOnly
              ? "This booking kept its original time. Read-only records can't be rescheduled."
              : "This booking is at its original time. Rescheduling checks the professional's and client's calendars and 9:00 AM – 5:00 PM ET hours."}
        </TabEmpty>
      ) : (
        changes.map((change, index) => <ChangeCard key={change.id} change={change} view={view} current={index === 0} />)
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <InfoCard title="Booking & payment">
          <InfoGrid
            rows={[
              { label: "Booking reference", value: <ArrowLink href={base}>{view.id}</ArrowLink> },
              { label: "Current status", value: view.status },
              { label: "Transaction", value: `${view.chargeId} · ${formatUsd(view.price)}` },
              { label: "Refund outcome", value: view.refund ? `Full refund · ${formatUsd(view.refund.amount)}` : "No refund · $0.00" },
            ]}
          />
          <div className="mt-4 flex flex-col gap-3">
            <ArrowLink href={transactionLink(view)}>Transaction Details · {view.chargeId}</ArrowLink>
            {view.refund && <ArrowLink href={refundLink(view.refund.id)}>Refund Details · {view.refund.id}</ArrowLink>}
            <ArrowLink href={base}>View Owner Booking Details</ArrowLink>
          </div>
        </InfoCard>
        <InfoCard title="Change audit">
          <AuditList items={audit} empty="No schedule changes have been recorded for this booking." />
          <p className="mt-4 text-[12px] text-muted-foreground">All timestamps are in America/New_York (EDT).</p>
        </InfoCard>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <ArrowLink href={professionalLink(view)}>Professional Details · {view.event.professional}</ArrowLink>
        <ArrowLink href={clientLink(view)}>Client Details · {view.event.client}</ArrowLink>
      </div>
    </div>
  );
}
