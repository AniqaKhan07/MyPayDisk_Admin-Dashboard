"use client";

import { useState } from "react";
import { BellRing, NotebookPen, RotateCcw } from "lucide-react";
import { refundCategories, reminderChannels, type RefundCategory, type ReminderChannel } from "@/components/owner/payments/payments-data";
import {
  MIN_TEXT,
  parseAmount,
  refundAmountError,
  reminderCooldown,
  textError,
  type RefundInput,
  type ReminderInput,
  type TransactionView,
} from "@/components/owner/payments/use-payments";
import { DialogShell, FormField, actionClass, inputClass, primaryClass } from "@/components/owner/professionals/ui";
import { formatUsd } from "@/lib/currency";

const textareaClass = `${inputClass} h-auto min-h-[88px] py-2.5 leading-[1.5]`;

type Errors = Partial<Record<"amount" | "category" | "reason" | "acknowledge" | "message" | "note", string>>;

function Summary({ rows }: { rows: readonly [string, string][] }) {
  return (
    <dl className="space-y-2 rounded-xl bg-surface p-4 text-[12px] leading-[1.45]">
      {rows.map(([label, text]) => (
        <div key={label} className="flex gap-4">
        <dt className="w-24 shrink-0 text-muted-foreground sm:w-[130px]">{label}</dt>
          <dd className="min-w-0 font-medium break-words text-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function TextArea({ label, value, onChange, error, placeholder, hint }: { label: string; value: string; onChange: (value: string) => void; error?: string; placeholder: string; hint: string }) {
  return (
    <FormField label={label} error={error} hint={`${hint} (${value.trim().length}/${MIN_TEXT} minimum).`}>
      {(props) => <textarea {...props} value={value} maxLength={500} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className={textareaClass} />}
    </FormField>
  );
}

/* ---------- Issue refund ---------- */

export function IssueRefundDialog({ tx, onClose, onConfirm }: { tx: TransactionView; onClose: () => void; onConfirm: (input: RefundInput) => void }) {
  const [mode, setMode] = useState<"full" | "partial">(tx.refunded > 0 ? "partial" : "full");
  const [amount, setAmount] = useState(tx.refundable.toFixed(2));
  const [category, setCategory] = useState<RefundCategory | "">("");
  const [reason, setReason] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const value = mode === "full" ? tx.refundable : parseAmount(amount);
  const after = Number.isNaN(value) ? tx.net : Math.max(0, tx.net - value);

  const submit = () => {
    const found: Errors = {};
    const amountProblem = mode === "full" ? undefined : refundAmountError(amount, tx);
    if (amountProblem) found.amount = amountProblem;
    if (!category) found.category = "Choose a reason category.";
    const reasonProblem = textError(reason, "a refund reason");
    if (reasonProblem) found.reason = reasonProblem;
    if (!acknowledged) found.acknowledge = "Confirm that the refund is final and goes back to the original payment method.";
    setErrors(found);
    if (Object.keys(found).length === 0 && category) onConfirm({ amount: value, category, reason });
  };

  return (
    <DialogShell
      title={`Issue a refund for ${tx.id}?`}
      description="The refund goes back to the client's original payment method and can't be reversed. The booking itself stays as it is."
      onClose={onClose}
      onSubmit={submit}
      width={600}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            <RotateCcw className="size-4" aria-hidden />
            Issue {Number.isNaN(value) ? "refund" : `${formatUsd(value)} refund`}
          </button>
        </>
      }
    >
      <Summary
        rows={[
          ["Payment", `${tx.id} · ${formatUsd(tx.amount)} · ${tx.status}`],
          ["Booking", `${tx.bookingId} · ${tx.service}`],
          ["Client / professional", `${tx.client} · ${tx.professional}`],
          ["Already refunded", tx.refunded > 0 ? `${formatUsd(tx.refunded)} · ${tx.refunds.map((refund) => refund.id).join(", ")}` : "Nothing yet"],
          ["Refund destination", tx.methodLabel],
        ]}
      />

      <fieldset>
        <legend className="mb-1.5 text-xs font-semibold text-foreground">Refund type</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              ["full", tx.refunded > 0 ? "Remaining balance" : "Full refund", formatUsd(tx.refundable)],
              ["partial", "Partial refund", "Choose an amount"],
            ] as const
          ).map(([option, label, note]) => (
            <label
              key={option}
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] transition ${
                mode === option ? "border-primary bg-primary-soft/60" : "border-border hover:border-primary/40"
              }`}
            >
              <input type="radio" name="refund-type" checked={mode === option} onChange={() => setMode(option)} className="mt-0.5 accent-[var(--primary)]" />
              <span>
                <span className="block font-semibold text-foreground">{label}</span>
                <span className="text-[12px] text-muted-foreground">{note}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        {mode === "partial" && (
          <FormField label="Refund amount (USD)" error={errors.amount} hint={`$1.00 – ${formatUsd(tx.refundable)}`}>
            {(props) => <input {...props} inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} className={inputClass} />}
          </FormField>
        )}
        <FormField label="Reason category" error={errors.category} className={mode === "full" ? "sm:col-span-2" : ""}>
          {(props) => (
            <select {...props} value={category} onChange={(event) => setCategory(event.target.value as RefundCategory | "")} className={inputClass}>
              <option value="">Choose a category…</option>
              {refundCategories.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          )}
        </FormField>
      </div>

      <TextArea
        label="Refund reason"
        value={reason}
        onChange={setReason}
        error={errors.reason}
        placeholder="e.g. Session ended early; client and professional agreed to refund half"
        hint="Shared with the client in the refund email and saved to the refund record"
      />

      <p className="rounded-xl bg-primary-soft/50 px-4 py-3 text-[12px] leading-[1.45] text-[#4b5468]">
        Payment after refund: <span className="font-semibold text-foreground">{formatUsd(after)}</span> · MyPayDesk fee (5%) recalculated to{" "}
        <span className="font-semibold text-foreground">{formatUsd(Math.round(after * 5) / 100)}</span>.
      </p>

      <div>
        <label className="flex items-start gap-2.5 text-[12px] leading-[1.45] text-foreground">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(event) => setAcknowledged(event.target.checked)}
            aria-invalid={Boolean(errors.acknowledge)}
            className="mt-0.5 size-4 accent-[var(--primary)]"
          />
          I understand this refund is final, goes to {tx.methodLabel}, and {tx.client} and {tx.professional} will be notified.
        </label>
        {errors.acknowledge && (
          <p role="alert" className="mt-1 text-[11px] text-danger">
            {errors.acknowledge}
          </p>
        )}
      </div>
    </DialogShell>
  );
}

/* ---------- Payment reminder ---------- */

export function ReminderDialog({ tx, onClose, onSend }: { tx: TransactionView; onClose: () => void; onSend: (input: ReminderInput) => void }) {
  const [channel, setChannel] = useState<ReminderChannel>("Email");
  const [message, setMessage] = useState(
    tx.status === "Failed"
      ? `Your payment of ${formatUsd(tx.amount)} for ${tx.bookingId} (${tx.service}) could not be processed. Please update your payment method to keep the booking.`
      : `Your payment of ${formatUsd(tx.amount)} for ${tx.bookingId} (${tx.service}) is awaiting confirmation. Please complete it before the appointment.`,
  );
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const found: Errors = {};
    const wait = reminderCooldown(tx);
    if (wait) found.message = `A reminder was sent less than an hour ago. Try again in ${wait} minute${wait === 1 ? "" : "s"}.`;
    const problem = textError(message, "a message");
    if (problem) found.message = problem;
    setErrors(found);
    if (Object.keys(found).length === 0) onSend({ channel, message });
  };

  const email = tx.booking.client?.email;
  return (
    <DialogShell
      title={`Send a payment reminder for ${tx.id}`}
      description={`${tx.client} gets a secure link to pay ${formatUsd(tx.amount)}. Reminders are limited to one per hour.`}
      onClose={onClose}
      onSubmit={submit}
      width={560}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            <BellRing className="size-4" aria-hidden />
            Send reminder
          </button>
        </>
      }
    >
      <Summary
        rows={[
          ["Payment", `${tx.id} · ${formatUsd(tx.amount)} · ${tx.status}`],
          ["Recipient", email ? `${tx.client} · ${email}` : tx.client],
          ["Previous reminders", tx.reminders.length ? `${tx.reminders.length} · last ${tx.reminders.at(-1)?.id}` : "None"],
        ]}
      />
      <FormField label="Channel">
        {(props) => (
          <select {...props} value={channel} onChange={(event) => setChannel(event.target.value as ReminderChannel)} className={inputClass}>
            {reminderChannels.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        )}
      </FormField>
      <TextArea label="Message" value={message} onChange={setMessage} error={errors.message} placeholder="Message to the client" hint="Sent with the payment link" />
    </DialogShell>
  );
}

/* ---------- Owner note ---------- */

export function PaymentNoteDialog({ recordId, onClose, onSave }: { recordId: string; onClose: () => void; onSave: (text: string) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  return (
    <DialogShell
      title="Add internal note"
      description={`Visible to platform admins only, on ${recordId}'s activity. Clients and professionals don't see it.`}
      onClose={onClose}
      onSubmit={() => {
        const problem = textError(text, "a note");
        setError(problem);
        if (!problem) onSave(text);
      }}
      width={520}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            <NotebookPen className="size-4" aria-hidden />
            Save note
          </button>
        </>
      }
    >
      <TextArea label="Note" value={text} onChange={setText} error={error} placeholder="e.g. Client confirmed the refund arrived on their statement" hint="Saved to the payment record" />
    </DialogShell>
  );
}
