"use client";

import { CalendarX, XCircle } from "lucide-react";
import { useBooking } from "@/components/owner/bookings/BookingDetail";
import { ArrowLink, AuditList, BookingStatusBadge, InfoCard, InfoGrid, TabEmpty } from "@/components/owner/bookings/booking-ui";
import { formatSlotDate } from "@/components/owner/bookings/use-bookings";
import { formatTimeRange } from "@/components/owner/calendar/calendar-utils";
import { dangerClass, formatDate, formatDateTime } from "@/components/owner/professionals/ui";
import { IntakeNotice, PeopleCard, noticeLabel, refundLink, transactionLink } from "@/components/owner/bookings/tabs/shared";
import { formatUsd } from "@/lib/currency";

/** Figma "Booking Cancellation Details" (57:7360). */
export function BookingCancellationTab() {
  const { view, base, openDialog } = useBooking();
  const { event, cancellation } = view;

  if (!cancellation) {
    return (
      <div className="space-y-6">
        <TabEmpty
          icon={<CalendarX className="size-6" aria-hidden />}
          title="This booking has not been cancelled"
          action={
            !view.readOnly && (
              <button type="button" onClick={() => openDialog("cancel")} className={dangerClass}>
                <XCircle className="size-4" aria-hidden />
                Cancel booking
              </button>
            )
          }
        >
          {view.readOnly
            ? "The appointment has already taken place, so there is no cancellation record and it can no longer be cancelled."
            : `${view.service} on ${formatSlotDate(event.date)}, ${formatTimeRange(event)} is still on both calendars. Cancelling needs a reason and acknowledgement; owner and professional cancellations refund the client in full.`}
        </TabEmpty>
        <PeopleCard view={view} />
      </div>
    );
  }

  const policy =
    cancellation.noticeMinutes >= 24 * 60
      ? "Full refund · More than 24h"
      : cancellation.role === "Client"
        ? "Full refund · Owner approved (under 24h)"
        : `Full refund · ${cancellation.role} cancellation`;
  const audit = view.audit.filter((item) => item.icon === "cancelled" || item.icon === "refund" || item.title === "Cancellation confirmation sent");

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <InfoCard title="Cancellation information">
          <InfoGrid
            rows={[
              { label: "Cancellation reference", value: cancellation.id },
              { label: "Cancellation status", value: "Completed" },
              { label: "Cancelled by", value: `${cancellation.actor} · ${cancellation.role}` },
              { label: "Cancelled at", value: `${formatDateTime(cancellation.at)} ET` },
              { label: "Source", value: cancellation.source },
              { label: "Reason category", value: cancellation.category },
              { label: "Notice before appointment", value: noticeLabel(cancellation.noticeMinutes) },
              { label: "Cancellation policy", value: view.refund ? policy : "No refund due · payment not captured" },
            ]}
          />
          <p className="mt-4 text-[13px] leading-[1.45] text-[#4b5468]">“{cancellation.reason}”</p>
          <p className="mt-2 text-[12px] leading-[1.45] text-muted-foreground">
            {cancellation.role === "Owner"
              ? "Recorded from an owner action in the Owner portal."
              : `Recorded from the ${cancellation.role.toLowerCase()}'s own request. No further Owner action is implied.`}
          </p>
        </InfoCard>

        <InfoCard title="Cancelled appointment">
          <InfoGrid
            rows={[
              { label: "Booking reference", value: <ArrowLink href={base}>{view.id}</ArrowLink> },
              { label: "Appointment type", value: `${view.service} · ${event.duration} min` },
              { label: "Appointment date", value: formatSlotDate(event.date) },
              { label: "Appointment time", value: `${formatTimeRange(event)} EDT` },
              { label: "Location", value: view.location },
              { label: "Booking created", value: formatDateTime(view.createdAt) },
            ]}
          />
          <div className="mt-4 flex flex-wrap items-center gap-3 text-[13px] text-[#4b5468]">
            <BookingStatusBadge status={view.status} />
            Time slot released · No appointment due
          </div>
          <div className="mt-4">
            <ArrowLink href={base}>View Owner Booking Details · {view.id}</ArrowLink>
          </div>
        </InfoCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PeopleCard view={view} />
        <InfoCard title="Payment & refund outcome">
          <InfoGrid
            rows={[
              { label: "Original payment", value: `${formatUsd(view.price)} · ${view.chargeId}` },
              { label: "Refund outcome", value: view.refund ? `${view.refund.amount < view.price ? "Remaining balance" : "Full refund"} · ${formatUsd(view.refund.amount)}` : view.ownerRefunds.length ? "Already refunded by owner" : "No refund" },
              { label: "Refund reference", value: view.refund ? `${view.refund.id} · ${formatDate(view.refund.at)}` : "—" },
              { label: "Net payment / balance due", value: "$0.00 / $0.00" },
            ]}
          />
          <div className="mt-4 flex flex-col gap-3">
            <ArrowLink href={transactionLink(view)}>Transaction Details · {view.chargeId}</ArrowLink>
            {view.refund && <ArrowLink href={`${base}/refund`}>View refund outcome · {view.refund.id}</ArrowLink>}
            {view.refund && <ArrowLink href={refundLink(view.refund.id)}>Refund Details · {view.refund.id}</ArrowLink>}
          </div>
        </InfoCard>
      </div>

      <InfoCard title="Cancellation audit">
        <AuditList items={audit} />
      </InfoCard>

      <IntakeNotice />
    </div>
  );
}
