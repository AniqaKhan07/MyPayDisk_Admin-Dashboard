"use client";

import { CalendarClock, NotebookPen } from "lucide-react";
import { useBooking } from "@/components/owner/bookings/BookingDetail";
import { ArrowLink, AuditList, BookingStatusBadge, InfoCard, InfoGrid } from "@/components/owner/bookings/booking-ui";
import { CALENDAR_TIMEZONE } from "@/components/owner/calendar/calendar-data";
import { formatTimeRange } from "@/components/owner/calendar/calendar-utils";
import { formatSlot, formatSlotDate } from "@/components/owner/bookings/use-bookings";
import { paymentTone } from "@/components/owner/clients/client-ui";
import { actionClass, formatDate, formatDateTime } from "@/components/owner/professionals/ui";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { IntakeNotice, PeopleCard, transactionLink, usd } from "@/components/owner/bookings/tabs/shared";

/** Figma "Owner Booking Details" (57:7880). */
export function BookingOverviewTab() {
  const { view, base, openDialog } = useBooking();
  const { event, payment } = view;
  const latest = view.changes.at(-1);
  const ownerRefunded = view.ownerRefunds.reduce((sum, item) => sum + item.amount, 0);
  const refunded = (view.refund?.amount ?? 0) + ownerRefunded;
  const paid = payment.status === "Paid" || payment.status === "Refunded";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <InfoCard title="Booking information">
            <InfoGrid
              rows={[
                { label: "Booking reference", value: view.id },
                { label: "Appointment type", value: `${view.service} · ${event.duration} min` },
                { label: "Appointment date", value: formatSlotDate(event.date) },
                { label: "Appointment time", value: formatTimeRange(event) },
                { label: "Location", value: view.location },
                { label: "Time zone", value: `${CALENDAR_TIMEZONE} (EDT)` },
              ]}
            />
            <div className="mt-5 flex flex-wrap items-center gap-3 text-[13px]">
              <span className="text-muted-foreground">Current status</span>
              <BookingStatusBadge status={view.status} />
              <span className="font-medium text-primary">{view.stage}</span>
            </div>
          </InfoCard>

          <InfoCard title="Reschedule history">
            {latest ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CalendarClock className="mt-0.5 size-[18px] shrink-0 text-[#4b5468]" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-[1.45] font-semibold text-foreground">
                      Rescheduled by {latest.actor} · {latest.role}
                    </p>
                    <p className="text-[12px] leading-[1.45] text-muted-foreground">
                      {formatSlot(latest.from)} → {formatSlot(latest.to)}
                    </p>
                  </div>
                  <time className="shrink-0 text-[12px] text-muted-foreground">{formatDateTime(latest.at)}</time>
                </div>
                <p className="text-[13px] text-[#4b5468]">
                  {view.changes.length === 1 ? "One schedule change" : `${view.changes.length} schedule changes`} · Payment unchanged
                </p>
              </div>
            ) : (
              <p className="text-[13px] text-[#4b5468]">
                {event.status === "Rescheduled" ? "Marked rescheduled before change tracking; the previous slot was not recorded." : "No schedule changes. The booking is at its original time."}
              </p>
            )}
            <div className="mt-4">
              <ArrowLink href={`${base}/reschedules`}>View reschedule history</ArrowLink>
            </div>
          </InfoCard>

          <InfoCard title="Cancellation details">
            {view.cancellation ? (
              <div className="space-y-2 text-[13px] leading-[1.45]">
                <p className="font-medium text-foreground">
                  Cancelled by {view.cancellation.actor} · {view.cancellation.role} on {formatDateTime(view.cancellation.at)} ET.
                </p>
                <p className="text-[#4b5468]">
                  {view.cancellation.category} · {view.cancellation.reason}
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-[13px] leading-[1.45]">
                <p className="font-medium text-foreground">This booking has not been cancelled.</p>
                <p className="text-muted-foreground">
                  {view.readOnly
                    ? "The appointment has taken place, so it can no longer be cancelled."
                    : "Appointment remains active. Owner cancellations need a reason, notify both parties and refund the client in full."}
                </p>
              </div>
            )}
            <div className="mt-4">
              <ArrowLink href={`${base}/cancellation`}>View cancellation details</ArrowLink>
            </div>
          </InfoCard>
        </div>

        <div className="space-y-6">
          <PeopleCard view={view} />

          <InfoCard title="Transaction & refund information">
            <InfoGrid
              rows={[
                { label: "Booking amount", value: usd(view.price) },
                {
                  label: "Payment status",
                  value: (
                    <span className="inline-flex flex-wrap items-center gap-2">
                      <StatusPill tone={paymentTone[payment.status === "Refunded" ? "Paid" : payment.status]}>{payment.status === "Refunded" ? "Paid" : payment.status}</StatusPill>
                      <span className="text-muted-foreground">{formatDate(view.createdAt)}</span>
                    </span>
                  ),
                },
                { label: "Transaction reference", value: view.chargeId },
                { label: "Payment method", value: view.method },
              ]}
            />
            <div className="mt-4">
              <ArrowLink href={transactionLink(view)}>Transaction Details · {view.chargeId}</ArrowLink>
            </div>
            <div className="my-5 border-t border-border/80" />
            <InfoGrid
              rows={[
                { label: "Refunded amount", value: usd(refunded) },
                { label: "Net payment", value: usd(paid ? view.price - refunded : 0) },
              ]}
            />
            <p className="mt-4 text-[13px] leading-[1.45] text-[#4b5468]">
              {view.refund
                ? `Refunded in full (${[...view.ownerRefunds.map((item) => item.id), view.refund.id].join(", ")}) after the cancellation.`
                : refunded > 0
                  ? `${refunded >= view.price ? "Refunded in full" : `Partially refunded (${usd(refunded)})`} by the owner · ${view.ownerRefunds.map((item) => item.id).join(", ")}.`
                : payment.status === "Failed"
                  ? `The card payment failed; ${usd(view.price)} is still due from the client.`
                  : payment.status === "Pending"
                    ? "Payment is captured when the booking is confirmed."
                    : view.changes.length
                      ? "No refund is associated with this booking. A schedule change did not change the payment."
                      : "No refund is associated with this booking."}
            </p>
          </InfoCard>
        </div>
      </div>

      <InfoCard
        title="Booking activity"
        aside={
          <button type="button" onClick={() => openDialog("note")} className={actionClass}>
            <NotebookPen className="size-4" aria-hidden />
            Add note
          </button>
        }
      >
        <AuditList items={view.audit} />
      </InfoCard>

      <IntakeNotice />
    </div>
  );
}
