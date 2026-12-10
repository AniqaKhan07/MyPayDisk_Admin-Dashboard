"use client";

import { ShieldCheck } from "lucide-react";
import { ArrowLink, AuthorityNotice, InfoCard, InfoGrid } from "@/components/owner/bookings/booking-ui";
import type { BookingView } from "@/components/owner/bookings/use-bookings";
import { clientHref, professionalHref } from "@/components/owner/layout/search-index";
import { formatUsd } from "@/lib/currency";

export const professionalLink = (view: BookingView) =>
  view.professional ? `/owner/professionals/${view.professional.slug}` : professionalHref(view.event.professional);
export const clientLink = (view: BookingView) => (view.client ? `/owner/clients/${view.client.slug}` : clientHref(view.event.client ?? ""));
export const transactionLink = (view: BookingView) => `/owner/payments/transactions/${view.chargeId}`;
export const refundLink = (id: string) => `/owner/payments/refunds/${id}`;

/** Figma "Professional & client" card. */
export function PeopleCard({ view }: { view: BookingView }) {
  return (
    <InfoCard title="Professional & client">
      <InfoGrid
        rows={[
          { label: `Professional · ${view.professional?.id ?? "—"}`, value: view.event.professional },
          { label: `Client · ${view.client?.id ?? "—"}`, value: view.event.client },
          { label: "Professional email", value: view.professional?.email ?? "Not on file" },
          { label: "Client email", value: view.client?.email ?? "Not on file" },
        ]}
      />
      <div className="mt-4 flex flex-wrap justify-between gap-3">
        <ArrowLink href={professionalLink(view)}>Professional Details</ArrowLink>
        <ArrowLink href={clientLink(view)}>Client Details</ArrowLink>
      </div>
    </InfoCard>
  );
}

/** Figma "Intake information is private" notice (bottom of Overview and Cancellation). */
export function IntakeNotice() {
  return (
    <AuthorityNotice title="Intake information is private" level="Not granted" icon={<ShieldCheck className="size-[18px]" aria-hidden />}>
      Private intake answers and notes are not shown. Client confirmation is required for access.
    </AuthorityNotice>
  );
}

/** "$120.00 USD". */
export const usd = (amount: number) => `${formatUsd(amount)} USD`;

/** 4350 → "72 hours 30 minutes". */
export function noticeLabel(minutes: number) {
  if (minutes <= 0) return "After the appointment start";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} hour${hours === 1 ? "" : "s"}`, rest && `${rest} minute${rest === 1 ? "" : "s"}`].filter(Boolean).join(" ");
}
