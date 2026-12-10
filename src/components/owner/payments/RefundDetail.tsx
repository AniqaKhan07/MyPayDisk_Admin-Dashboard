"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { CircleCheck, Download, Lock, NotebookPen } from "lucide-react";
import { AuthorityNotice } from "@/components/owner/bookings/booking-ui";
import { clientLink, professionalLink } from "@/components/owner/bookings/tabs/shared";
import { toCsv } from "@/components/owner/clients/client-ui";
import { downloadCsv } from "@/components/owner/dashboard/export-report";
import { PaymentNoteDialog } from "@/components/owner/payments/PaymentDialogs";
import { transactionHref } from "@/components/owner/payments/PaymentsOverview";
import {
  AmountRows,
  BackLink,
  DetailSkeleton,
  FieldGrid,
  PageFooter,
  RecordLink,
  RecordNotFound,
  SectionCard,
  SummaryCard,
  Timeline,
  TxStatusPill,
  stamp,
} from "@/components/owner/payments/payment-ui";
import { findRefund, refundHistory, usePayments } from "@/components/owner/payments/use-payments";
import { actionClass } from "@/components/owner/professionals/ui";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { formatUsd } from "@/lib/currency";
import { useHydrated } from "@/lib/owner-storage";

/** Figma "33 · Refund details" (57:8526). Reads the route param: render inside <Suspense>. */
export function RefundDetail() {
  const params = useParams<{ refundId: string }>();
  const hydrated = useHydrated();
  const store = usePayments();
  const [noting, setNoting] = useState(false);

  if (!hydrated) return <DetailSkeleton />;
  const found = findRefund(store.transactions, params.refundId);
  if (!found) return <RecordNotFound kind="Refund" routeId={params.refundId} />;

  const { refund, tx } = found;
  const { booking } = tx;
  const others = tx.refunds.filter((item) => item.id !== refund.id);
  const othersTotal = others.reduce((sum, item) => sum + item.amount, 0);
  const notes = store.records.notes[refund.id] ?? [];

  const downloadRecord = () => {
    const file = `refund-${refund.id}.csv`;
    downloadCsv(
      file,
      toCsv(
        ["Field", "Value"],
        [
          ["Refund", refund.id],
          ["Status", "Completed"],
          ["Type", refund.type],
          ["Source", refund.source],
          ["Amount (USD)", refund.amount.toFixed(2)],
          ["Share of payment", `${refund.percent}%`],
          ["Original payment", `${tx.id} · ${tx.amount.toFixed(2)} USD`],
          ["Booking", `${tx.bookingId} · ${tx.service}`],
          ["Client", tx.client],
          ["Professional", tx.professional],
          ["Destination", tx.methodLabel],
          ["Category", refund.category],
          ["Reason", refund.reason],
          ["Requested", stamp(refund.requestedAt)],
          ["Submitted to processor", stamp(refund.submittedAt)],
          ["Completed", stamp(refund.completedAt)],
          ["Processor reference", refund.processorRef],
        ],
      ),
    );
    store.logExport({ file, scope: `Refund record · ${refund.id}`, rows: 1 });
    showToast(`Refund record ${refund.id} downloaded`);
  };

  return (
    <div className="space-y-6">
      {/* Figma "Page heading" */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] leading-[1.45] font-semibold tracking-tight text-foreground">Refund details</h1>
            <StatusPill tone="primary">Read-only</StatusPill>
          </div>
          <p className="mt-1 text-[13px] leading-[1.45] text-muted-foreground">View the refund outcome and its relationship to the original service payment.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={downloadRecord} className={actionClass}>
            <Download className="size-4" aria-hidden />
            Download record
          </button>
          <button type="button" onClick={() => setNoting(true)} className={actionClass}>
            <NotebookPen className="size-4" aria-hidden />
            Add note
          </button>
        </div>
      </div>

      <BackLink href={transactionHref(tx.id)}>{tx.id}</BackLink>

      <SummaryCard
        reference={refund.id}
        pills={
          <>
            <StatusPill tone="primary">Completed</StatusPill>
            <StatusPill tone={refund.type === "Full refund" ? "neutral" : "info"}>{refund.type}</StatusPill>
          </>
        }
        caption="Refunded amount"
        amount={formatUsd(refund.amount)}
        note={`USD · ${refund.percent}% of original payment`}
      />

      <AuthorityNotice title="Refund information is read-only" level="Read-only" icon={<Lock className="size-[18px]" aria-hidden />}>
        Completed refunds can&apos;t be edited or reversed.{" "}
        {tx.canRefund ? `${formatUsd(tx.refundable)} of ${tx.id} can still be refunded from the transaction.` : `${tx.id} has no refundable balance left.`}
      </AuthorityNotice>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <SectionCard title="Refund outcome" aside="Confirmed by processor">
            <div className="flex gap-3 rounded-xl bg-primary-soft p-4 text-primary">
              <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
              <div className="space-y-1">
                <p className="text-[14px] leading-[1.45] font-semibold">Refund completed successfully</p>
                <p className="text-[12px] leading-[1.45]">
                  {formatUsd(refund.amount)} was returned to {tx.client}&apos;s original payment method, {tx.methodLabel}.
                </p>
              </div>
            </div>
            <FieldGrid
              groups={[
                [
                  { label: "Completed at", value: stamp(refund.completedAt) },
                  { label: "Destination", value: "Original payment method", note: tx.methodLabel },
                ],
              ]}
            />
            <p className="border-t border-border/80 pt-[18px] text-[12px] leading-[1.45] text-muted-foreground">
              Processor status: succeeded. No failure or rejection was reported. Bank posting times may vary after processor completion.
            </p>
          </SectionCard>

          <SectionCard title="Refund record">
            <FieldGrid
              groups={[
                [
                  { label: "Refund reference", value: refund.id },
                  { label: "Processor refund reference", value: refund.processorRef },
                ],
                [
                  { label: "Requested", value: stamp(refund.requestedAt) },
                  { label: "Submitted to processor", value: stamp(refund.submittedAt) },
                ],
                [
                  { label: "Source", value: refund.source, note: refund.source === "Booking cancellation" ? "Platform policy: cancellations refund in full" : "Issued from Payments & Refunds" },
                  { label: "Issued by", value: refund.actor },
                ],
              ]}
            />
            <div className="space-y-1.5 border-t border-border/80 pt-[18px]">
              <p className="text-[12px] leading-[1.45] text-muted-foreground">Reason</p>
              <p className="text-[13px] leading-[1.45] font-medium text-foreground">{refund.category}</p>
              <p className="text-[12px] leading-[1.45] break-words text-muted-foreground">{refund.reason}</p>
            </div>
          </SectionCard>

          <SectionCard title="Amount reconciliation">
            <AmountRows
              rows={[
                { label: "Original service payment", value: formatUsd(tx.amount) },
                ...(others.length ? [{ label: `Other refunds (${others.map((item) => item.id).join(", ")})`, value: `−${formatUsd(othersTotal)}` }] : []),
                { label: "This completed refund", value: `−${formatUsd(refund.amount)}` },
              ]}
              total={{ label: "Payment after refund", value: formatUsd(tx.net) }}
              note="These are service-payment amounts, not MyPayDesk platform earnings."
            />
          </SectionCard>

          {notes.length > 0 && (
            <SectionCard title="Owner notes" aside={`${notes.length} note${notes.length === 1 ? "" : "s"}`}>
              <ul className="space-y-3">
                {[...notes].reverse().map((note) => (
                  <li key={note.at} className="rounded-xl bg-surface/70 px-4 py-3">
                    <p className="flex flex-wrap justify-between gap-2 text-[12px] leading-[1.45] font-semibold text-foreground">
                      {note.actor}
                      <time dateTime={note.at} className="font-normal text-muted-foreground">
                        {stamp(note.at)}
                      </time>
                    </p>
                    <p className="mt-1 text-[12px] leading-[1.45] break-words text-[#4b5468]">{note.text}</p>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
        </div>

        <div className="space-y-6">
          <SectionCard title="Related transaction">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <RecordLink href={transactionHref(tx.id)} strong>
                {tx.id}
              </RecordLink>
              <TxStatusPill status={tx.status} />
            </div>
            <FieldGrid
              groups={[
                [{ label: "Related booking", value: <RecordLink href={`/owner/bookings/${tx.bookingId}/refund`}>{tx.bookingId}</RecordLink>, note: `${tx.service} · ${booking.status}` }],
                [
                  { label: "Client", value: <RecordLink href={clientLink(booking)}>{tx.client}</RecordLink> },
                  { label: "Professional", value: <RecordLink href={professionalLink(booking)}>{tx.professional}</RecordLink> },
                ],
                [{ label: "Original payment captured", value: tx.settledAt ? stamp(tx.settledAt) : "—" }],
              ]}
            />
          </SectionCard>

          <SectionCard title="Refund status history" aside="ET">
            <Timeline items={refundHistory(refund)} />
            <div className="flex items-center justify-between gap-3 border-t border-border/80 pt-[18px]">
              <p className="text-[11px] leading-[1.45] text-primary">Latest processor status</p>
              <StatusPill tone="primary">Succeeded</StatusPill>
            </div>
          </SectionCard>
        </div>
      </div>

      <PageFooter right={`${refund.id} · ${refund.processorRef} · times in ET`} />

      {noting && (
        <PaymentNoteDialog
          recordId={refund.id}
          onClose={() => setNoting(false)}
          onSave={(text) => {
            store.addNote(refund.id, text);
            setNoting(false);
            showToast(`Internal note added to ${refund.id}`);
          }}
        />
      )}
    </div>
  );
}
