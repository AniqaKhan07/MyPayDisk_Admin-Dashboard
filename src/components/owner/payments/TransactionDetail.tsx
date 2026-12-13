"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BellRing, CheckCircle2, Download, Lock, NotebookPen, RotateCcw, ShieldCheck, X } from "lucide-react";
import { AuthorityNotice } from "@/components/owner/bookings/booking-ui";
import { formatSlot } from "@/components/owner/bookings/use-bookings";
import { clientLink, professionalLink } from "@/components/owner/bookings/tabs/shared";
import { toCsv } from "@/components/owner/clients/client-ui";
import { downloadCsv } from "@/components/owner/dashboard/export-report";
import { IssueRefundDialog, PaymentNoteDialog, ReminderDialog } from "@/components/owner/payments/PaymentDialogs";
import { refundHref } from "@/components/owner/payments/PaymentsOverview";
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
import { findTransaction, transactionActivity, usePayments, type TransactionView } from "@/components/owner/payments/use-payments";
import { actionClass, primaryClass } from "@/components/owner/professionals/ui";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { formatUsd } from "@/lib/currency";
import { useHydrated } from "@/lib/owner-storage";

type Dialog = "refund" | "reminder" | "note";

interface Result {
  title: string;
  rows: [string, string][];
  link?: { href: string; label: string };
}

export function ResultCard({ result, onDismiss }: { result: Result; onDismiss: () => void }) {
  return (
    <section aria-live="polite" className={`space-y-4 p-6 ${cardClassName}`}>
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <CheckCircle2 className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[20px] leading-[1.45] font-semibold text-foreground">{result.title}</h2>
          <p className="text-[12px] leading-[1.45] text-muted-foreground">Saved to the payment record and logged in the activity.</p>
        </div>
        <button type="button" onClick={onDismiss} aria-label="Dismiss result" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <dl className="space-y-2 rounded-xl bg-surface p-4 text-[12px] leading-[1.45]">
        {result.rows.map(([label, text]) => (
          <div key={label} className="flex gap-4">
            <dt className="w-[100px] shrink-0 text-muted-foreground sm:w-[140px]">{label}</dt>
            <dd className="min-w-0 font-medium break-words text-foreground">{text}</dd>
          </div>
        ))}
      </dl>
      {result.link && (
        <Link href={result.link.href} onClick={onDismiss} className={primaryClass}>
          {result.link.label}
        </Link>
      )}
    </section>
  );
}

function receiptCsv(tx: TransactionView) {
  const rows: [string, string][] = [
    ["Receipt", `MyPayDesk service payment ${tx.id}`],
    ["Booking", `${tx.bookingId} · ${tx.service}`],
    ["Appointment", formatSlot(tx.booking.event)],
    ["Client", tx.client],
    ["Professional", tx.professional],
    ["Payment method", `${tx.methodLabel} (${tx.methodKind})`],
    ["Processor reference", tx.processorRef],
    ["Created", stamp(tx.createdAt)],
    ["Captured", tx.settledAt && tx.baseStatus === "Paid" ? stamp(tx.settledAt) : "Not captured"],
    ["Payment status", tx.status],
    ["Original amount (USD)", tx.amount.toFixed(2)],
    ...tx.refunds.map((refund): [string, string] => [`Refund ${refund.id} (USD)`, `-${refund.amount.toFixed(2)} · ${refund.type} · ${stamp(refund.completedAt)}`]),
    ["Payment after refunds (USD)", tx.net.toFixed(2)],
  ];
  return toCsv(["Field", "Value"], rows);
}

/** Figma "32 · Transaction details" (57:8793). Reads the route param: render inside <Suspense>. */
export function TransactionDetail() {
  const params = useParams<{ transactionId: string }>();
  const hydrated = useHydrated();
  const store = usePayments();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  if (!hydrated) return <DetailSkeleton />;
  const tx = findTransaction(store.transactions, params.transactionId);
  if (!tx) return <RecordNotFound kind="Transaction" routeId={params.transactionId} />;

  const { booking } = tx;
  const close = () => setDialog(null);
  const refundBlocked =
    tx.baseStatus === "Failed"
      ? "The card payment failed, so there is nothing to refund."
      : tx.baseStatus === "Pending"
        ? "The payment hasn't been captured yet, so there is nothing to refund."
        : tx.refundable <= 0
          ? "This payment has been refunded in full."
          : undefined;

  const downloadReceipt = () => {
    const file = `receipt-${tx.id}.csv`;
    downloadCsv(file, receiptCsv(tx));
    store.logExport({ file, scope: `Receipt · ${tx.id}`, rows: 1 });
    showToast(`Receipt for ${tx.id} downloaded`);
  };

  return (
    <div className="space-y-6">
      {/* Figma "Page heading" */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl leading-[1.45] font-semibold tracking-tight text-foreground sm:text-[28px]">Transaction details</h1>
          <p className="mt-1 text-[13px] leading-[1.45] text-muted-foreground">Review the payment record, associated booking and refund history.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={downloadReceipt} className={actionClass}>
            <Download className="size-4" aria-hidden />
            Download receipt
          </button>
          <button type="button" onClick={() => setDialog("note")} className={actionClass}>
            <NotebookPen className="size-4" aria-hidden />
            Add note
          </button>
          {tx.canRemind && (
            <button type="button" onClick={() => setDialog("reminder")} className={actionClass}>
              <BellRing className="size-4" aria-hidden />
              Send reminder
            </button>
          )}
          <button type="button" onClick={() => setDialog("refund")} disabled={!tx.canRefund} title={refundBlocked} className={tx.canRefund ? primaryClass : actionClass}>
            {tx.canRefund ? <RotateCcw className="size-4" aria-hidden /> : <Lock className="size-4" aria-hidden />}
            Issue refund
          </button>
        </div>
      </div>

      <BackLink href="/owner/payments">All transactions</BackLink>

      {result && <ResultCard result={result} onDismiss={() => setResult(null)} />}

      <SummaryCard
        reference={tx.id}
        pills={
          <>
            <TxStatusPill status={tx.baseStatus} />
            {tx.refunded > 0 && <TxStatusPill status={tx.status} />}
          </>
        }
        caption="Original service payment"
        amount={formatUsd(tx.amount)}
        note={`USD · ${tx.methodLabel}`}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <SectionCard title="Payment information" aside="All amounts in USD">
            <FieldGrid
              groups={[
                [
                  { label: "Transaction reference", value: tx.id },
                  { label: "Related booking", value: <RecordLink href={`/owner/bookings/${tx.bookingId}`}>{tx.bookingId}</RecordLink>, note: tx.service },
                ],
                [
                  { label: "Payment method", value: tx.methodLabel, note: tx.methodKind },
                  { label: "Processor reference", value: tx.processorRef },
                ],
                [
                  { label: "Created", value: stamp(tx.createdAt) },
                  tx.baseStatus === "Paid"
                    ? { label: "Paid / captured", value: tx.settledAt ? stamp(tx.settledAt) : "—" }
                    : tx.baseStatus === "Failed"
                      ? { label: "Declined", value: tx.settledAt ? stamp(tx.settledAt) : "—", note: "Card declined by the issuer" }
                      : { label: "Paid / captured", value: "Not captured yet", note: "Captured when the booking is confirmed" },
                ],
              ]}
            />
          </SectionCard>

          <SectionCard title="Booking & parties">
            <FieldGrid
              groups={[
                [
                  { label: "Client", value: <RecordLink href={clientLink(booking)}>{tx.client}</RecordLink>, note: booking.client?.email ?? "Email not on file" },
                  { label: "Professional", value: <RecordLink href={professionalLink(booking)}>{tx.professional}</RecordLink>, note: booking.professional?.email ?? "Email not on file" },
                ],
                [
                  { label: "Service", value: tx.service, note: formatSlot(booking.event) },
                  { label: "Booking status", value: booking.status, note: booking.stage },
                ],
              ]}
            />
          </SectionCard>

          <SectionCard title={tx.refunds.length === 1 ? "Related refund" : "Related refunds"} aside={`${tx.refunds.length} refund${tx.refunds.length === 1 ? "" : "s"}`}>
            {tx.refunds.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[12px] leading-[1.45] text-muted-foreground">{refundBlocked ?? "No refund has been issued for this payment."}</p>
                {tx.canRefund && (
                  <button type="button" onClick={() => setDialog("refund")} className={actionClass}>
                    <RotateCcw className="size-4" aria-hidden />
                    Issue refund
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-border/80">
                {tx.refunds.map((refund) => (
                  <div key={refund.id} className="space-y-[18px] py-[18px] first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <RecordLink href={refundHref(refund.id)} strong>
                          {refund.id}
                        </RecordLink>
                        <p className="mt-1 text-[12px] leading-[1.45] text-muted-foreground">
                          {refund.type} · {refund.category} · {refund.source}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <p className="text-[17px] leading-[1.45] font-semibold text-primary tabular-nums">{formatUsd(refund.amount)}</p>
                        <StatusPill tone="primary">Completed</StatusPill>
                      </div>
                    </div>
                    <FieldGrid
                      groups={[
                        [
                          { label: "Requested", value: stamp(refund.requestedAt) },
                          { label: "Completed", value: stamp(refund.completedAt) },
                        ],
                      ]}
                    />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Owner notes & reminders"
            aside={
              <button type="button" onClick={() => setDialog("note")} className="font-semibold text-primary hover:underline">
                Add note
              </button>
            }
          >
            {tx.notes.length + tx.reminders.length === 0 ? (
              <p className="text-[12px] text-muted-foreground">No internal notes or reminders on this payment.</p>
            ) : (
              <ul className="space-y-3">
                {[
                  ...tx.notes.map((note) => ({ at: note.at, title: `Note · ${note.actor}`, text: note.text })),
                  ...tx.reminders.map((reminder) => ({ at: reminder.at, title: `${reminder.id} · ${reminder.channel} reminder to ${reminder.to}`, text: reminder.message })),
                ]
                  .sort((a, b) => b.at.localeCompare(a.at))
                  .map((item) => (
                    <li key={`${item.at}-${item.title}`} className="rounded-xl bg-surface px-4 py-3">
                      <p className="flex flex-wrap justify-between gap-2 text-[12px] leading-[1.45] font-semibold text-foreground">
                        {item.title}
                        <time dateTime={item.at} className="font-normal text-muted-foreground">
                          {stamp(item.at)}
                        </time>
                      </p>
                      <p className="mt-1 text-[12px] leading-[1.45] break-words text-[#4b5468]">{item.text}</p>
                    </li>
                  ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Payment breakdown">
            <AmountRows
              rows={[
                { label: "Original service payment", value: formatUsd(tx.amount) },
                tx.baseStatus === "Paid"
                  ? { label: tx.refunds.length > 1 ? `Completed refunds (${tx.refunds.length})` : "Completed refund", value: tx.refunded > 0 ? `−${formatUsd(tx.refunded)}` : formatUsd(0) }
                  : { label: "Captured", value: formatUsd(0) },
                { label: "MyPayDesk platform fee (5%)", value: formatUsd(tx.fee) },
              ]}
              total={{ label: tx.baseStatus === "Paid" ? "Payment after refund" : "Amount due from client", value: formatUsd(tx.baseStatus === "Paid" ? tx.net : tx.amount) }}
              note={`Service-payment amounts only. These figures do not represent MyPayDesk earnings. Professional payout: ${formatUsd(tx.net - tx.fee)}.`}
            />
          </SectionCard>

          <SectionCard title="Transaction activity" aside="ET">
            <Timeline items={transactionActivity(tx)} />
          </SectionCard>

          {refundBlocked ? (
            <AuthorityNotice title={tx.refundable <= 0 && tx.baseStatus === "Paid" ? "Fully refunded" : "Refunds unavailable"} level="Read-only">
              {refundBlocked}
            </AuthorityNotice>
          ) : (
            <AuthorityNotice title="Refund authority granted" level="Granted" icon={<ShieldCheck className="size-[18px] text-primary" aria-hidden />}>
              Up to {formatUsd(tx.refundable)} can be refunded to {tx.methodLabel}. Refunds are final and both parties are notified.
            </AuthorityNotice>
          )}
        </div>
      </div>

      <PageFooter right={`${tx.id} · ${tx.processorRef} · times in ET`} />

      {dialog === "refund" && tx.canRefund && (
        <IssueRefundDialog
          tx={tx}
          onClose={close}
          onConfirm={(input) => {
            const refund = store.issueRefund(tx, input);
            close();
            const after = Math.max(0, tx.net - refund.amount);
            setResult({
              title: after > 0 ? "Partial refund issued" : "Refund issued",
              rows: [
                ["Refund", `${refund.id} · ${formatUsd(refund.amount)} to ${tx.methodLabel}`],
                ["Payment", `${tx.id} · ${after > 0 ? "Partially refunded" : "Refunded"} · ${formatUsd(after)} retained`],
                ["Reason", `${refund.category} · ${refund.reason}`],
                ["Recorded", `${stamp(refund.requestedAt)} · by ${refund.actor}`],
              ],
              link: { href: refundHref(refund.id), label: `View refund ${refund.id}` },
            });
            showToast(`${refund.id} · ${formatUsd(refund.amount)} refunded to ${tx.client}`);
          }}
        />
      )}
      {dialog === "reminder" && tx.canRemind && (
        <ReminderDialog
          tx={tx}
          onClose={close}
          onSend={(input) => {
            const reminder = store.sendReminder(tx, input);
            close();
            setResult({
              title: "Payment reminder sent",
              rows: [
                ["Reminder", `${reminder.id} · ${reminder.channel}`],
                ["Recipient", `${reminder.to}${tx.booking.client?.email ? ` · ${tx.booking.client.email}` : ""}`],
                ["Payment", `${tx.id} · ${formatUsd(tx.amount)} · ${tx.status}`],
                ["Sent", stamp(reminder.at)],
              ],
            });
            showToast(`Reminder ${reminder.id} sent to ${reminder.to}`);
          }}
        />
      )}
      {dialog === "note" && (
        <PaymentNoteDialog
          recordId={tx.id}
          onClose={close}
          onSave={(text) => {
            store.addNote(tx.id, text);
            close();
            showToast(`Internal note added to ${tx.id}`);
          }}
        />
      )}
    </div>
  );
}
