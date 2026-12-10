"use client";

import type { ReactNode } from "react";
import { CircleCheck, RotateCcw } from "lucide-react";
import { useBooking } from "@/components/owner/bookings/BookingDetail";
import { ArrowLink, AuditList, InfoCard, InfoGrid, TabEmpty } from "@/components/owner/bookings/booking-ui";
import { formatTimeRange } from "@/components/owner/calendar/calendar-utils";
import { formatSlotDate } from "@/components/owner/bookings/use-bookings";
import { formatDate, formatDateTime } from "@/components/owner/professionals/ui";
import { cardClassName } from "@/components/owner/shared/Panel";
import { clientLink, professionalLink, refundLink, transactionLink } from "@/components/owner/bookings/tabs/shared";
import { formatUsd } from "@/lib/currency";

function Reconciliation({ rows, links }: { rows: readonly { label: string; value: string; note: string }[]; links: ReactNode }) {
  return (
    <InfoCard title="Payment reconciliation">
      <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-[12px] text-muted-foreground">{row.label}</dt>
            <dd className="mt-1 text-[24px] leading-[1.3] font-semibold text-foreground tabular-nums">{row.value}</dd>
            <dd className="mt-1 text-[12px] text-muted-foreground">{row.note}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap justify-between gap-3 border-t border-border/80 pt-4">{links}</div>
    </InfoCard>
  );
}

/** Refunds the owner issued from Payments & Refunds (partial or full, booking not cancelled). */
function OwnerRefunds({ view }: { view: ReturnType<typeof useBooking>["view"] }) {
  const total = view.ownerRefunds.reduce((sum, item) => sum + item.amount, 0);
  return (
    <InfoCard title="Owner refunds" aside={<span className="text-[12px] text-muted-foreground">{view.ownerRefunds.length} refund{view.ownerRefunds.length === 1 ? "" : "s"} · {formatUsd(total)}</span>}>
      <ul className="divide-y divide-border/70">
        {view.ownerRefunds.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <ArrowLink href={refundLink(item.id)}>{item.id}</ArrowLink>
              <p className="text-[12px] text-muted-foreground">
                {item.category} · completed {formatDateTime(item.completedAt)} ET · by {item.actor}
              </p>
            </div>
            <p className="text-[17px] font-semibold text-primary tabular-nums">{formatUsd(item.amount)}</p>
          </li>
        ))}
      </ul>
    </InfoCard>
  );
}

/** Figma "Booking Refund Outcome Details" (57:7100). */
export function BookingRefundTab() {
  const { view, base } = useBooking();
  const { event, refund, cancellation, payment } = view;
  const ownerRefunded = view.ownerRefunds.reduce((sum, item) => sum + item.amount, 0);

  if (!refund || !cancellation) {
    const due = payment.status === "Failed" || payment.status === "Pending" ? view.price : 0;
    const captured = payment.status === "Paid" || ownerRefunded > 0 ? view.price - ownerRefunded : 0;
    return (
      <div className="space-y-6">
        {view.ownerRefunds.length > 0 ? (
          <OwnerRefunds view={view} />
        ) : (
          <TabEmpty icon={<RotateCcw className="size-6" aria-hidden />} title="No refund for this booking">
            {view.status === "Cancelled"
              ? "The booking was cancelled before any payment was captured, so nothing was refunded."
              : "Refunds are issued automatically when a booking is cancelled, or by the owner from Payments & Refunds. None has been issued, so the original payment stands."}
          </TabEmpty>
        )}
        <Reconciliation
          rows={[
            { label: "Original payment", value: formatUsd(view.price), note: `${view.chargeId} · ${ownerRefunded > 0 ? "Paid" : payment.status}` },
            { label: "Refunded amount", value: formatUsd(-ownerRefunded), note: ownerRefunded > 0 ? view.ownerRefunds.map((item) => item.id).join(", ") : "No refund issued" },
            { label: "Net payment", value: formatUsd(captured), note: captured ? "Funds retained for the session" : ownerRefunded > 0 ? "Fully refunded" : "Nothing captured yet" },
            { label: "Outstanding balance", value: formatUsd(due), note: due ? (payment.status === "Failed" ? "Card declined · due from client" : "Captured on confirmation") : "Nothing due from client" },
          ]}
          links={<ArrowLink href={transactionLink(view)}>Transaction Details · {view.chargeId}</ArrowLink>}
        />
      </div>
    );
  }

  const audit = view.audit.filter((item) => item.icon === "payment" || item.icon === "cancelled" || item.icon === "refund");

  return (
    <div className="space-y-6">
      <section className={`flex flex-wrap items-center gap-4 p-6 ${cardClassName}`}>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
          <CircleCheck className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[20px] leading-[1.45] font-semibold text-foreground">{ownerRefunded > 0 ? "Remaining balance refunded" : "Full refund completed"}</h2>
          <p className="text-[13px] text-[#4b5468]">Returned to the original payment method · {formatDateTime(refund.at)} ET</p>
        </div>
        <div className="text-right">
          <p className="text-[28px] leading-[1.3] font-semibold text-foreground tabular-nums">{formatUsd(refund.amount)}</p>
          <p className="text-[12px] text-muted-foreground">USD · {view.price > 0 ? Math.round((refund.amount / view.price) * 100) : 100}% of payment</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <InfoCard title="Refund information">
          <InfoGrid
            rows={[
              { label: "Refund reference", value: refund.id },
              { label: "Outcome status", value: "Completed" },
              { label: "Processed by", value: "Platform · Automatic policy" },
              { label: "Initiated at", value: `${formatDateTime(cancellation.at)} ET` },
              { label: "Refund destination", value: view.method },
              { label: "Refund type", value: ownerRefunded > 0 ? "Remaining balance" : "Full refund" },
              { label: "Reason", value: cancellation.category },
              { label: "Policy applied", value: cancellation.noticeMinutes >= 24 * 60 ? "More than 24h · 100% refund" : `${cancellation.role} cancellation · 100% refund` },
            ]}
          />
        </InfoCard>
        <InfoCard title="Related booking">
          <InfoGrid
            rows={[
              { label: "Booking reference", value: <ArrowLink href={base}>{view.id}</ArrowLink> },
              { label: "Booking status", value: view.status },
              { label: "Appointment", value: `${formatSlotDate(event.date)} · ${formatTimeRange(event)}` },
              { label: "Appointment type", value: `${view.service} · ${event.duration} min` },
              { label: "Professional", value: `${event.professional} · ${view.professional?.id ?? "—"}` },
              { label: "Client", value: `${event.client} · ${view.client?.id ?? "—"}` },
            ]}
          />
          <div className="mt-4 flex flex-wrap justify-between gap-3">
            <ArrowLink href={professionalLink(view)}>Professional Details</ArrowLink>
            <ArrowLink href={clientLink(view)}>Client Details</ArrowLink>
          </div>
          <div className="mt-3">
            <ArrowLink href={`${base}/cancellation`}>View cancellation details · {cancellation.id}</ArrowLink>
          </div>
        </InfoCard>
      </div>

      <Reconciliation
        rows={[
          { label: "Original payment", value: formatUsd(view.price), note: `${view.chargeId} · ${formatDate(view.createdAt)}` },
          { label: "Refunded amount", value: formatUsd(-(refund.amount + ownerRefunded)), note: [...view.ownerRefunds.map((item) => item.id), `${refund.id} · ${formatDate(refund.at)}`].join(", ") },
          { label: "Net payment", value: formatUsd(0), note: "No funds retained" },
          { label: "Outstanding balance", value: formatUsd(0), note: "Nothing due from client" },
        ]}
        links={
          <>
            <ArrowLink href={transactionLink(view)}>Transaction Details · {view.chargeId}</ArrowLink>
            <ArrowLink href={refundLink(refund.id)}>Refund Transaction Details · {refund.id}</ArrowLink>
          </>
        }
      />

      <InfoCard title="Refund audit">
        <AuditList items={audit} />
      </InfoCard>
    </div>
  );
}
