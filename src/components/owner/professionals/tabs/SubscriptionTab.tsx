"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { planNames, plans, type PlanName } from "@/components/owner/professionals/professionals-data";
import { useProfessional } from "@/components/owner/professionals/ProfessionalDetail";
import { DialogShell, FieldRows, FormField, actionClass, formatDate, inputClass, primaryClass } from "@/components/owner/professionals/ui";
import { Panel, cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { addDays, type IsoDate } from "@/lib/date-range";
import { formatUsd } from "@/lib/currency";

const RENEWAL: IsoDate = "2026-11-01";

/** Figma "Professional Details — Subscription" (57:5042). */
export function SubscriptionTab() {
  const { record, stats, changePlan } = useProfessional();
  const [changing, setChanging] = useState(false);
  const plan = plans[record.plan];
  const billingActive = record.status === "Active";
  const monthBookings = stats.sessions.filter((event) => event.date.startsWith("2026-10") && event.status !== "Cancelled").length;
  const activeTypes = record.services.filter((service) => service.active).length;
  const invoices = [0, 1, 2].map((index) => {
    const date = `2026-${String(10 - index).padStart(2, "0")}-01` as IsoDate;
    return { id: `INV-${record.id.replace("PRO-", "")}-${10 - index}`, date, period: `${formatDate(date)} – ${formatDate(addDays(`2026-${String(11 - index).padStart(2, "0")}-01` as IsoDate, -1))}` };
  }).filter((invoice) => invoice.date >= record.joinedAt.slice(0, 7) + "-01");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-[366px_minmax(0,1fr)]">
        <article className={`flex flex-col gap-4 p-6 ${cardClassName}`}>
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-muted-foreground">Current plan</span>
            <StatusPill tone={billingActive ? "lavender" : "warning"}>{billingActive ? "Active" : "Paused"}</StatusPill>
          </div>
          <p className="text-[30px] leading-[1.45] font-semibold text-foreground">{record.plan}</p>
          <p className="flex items-baseline gap-1.5">
            <span className="text-[32px] leading-[1.45] font-semibold text-foreground">{formatUsd(plan.price)}</span>
            <span className="text-[12px] text-muted-foreground">per month</span>
          </p>
          <p className="text-[12px] leading-[1.45] text-muted-foreground">
            {billingActive ? `Renews on ${formatDate(RENEWAL)} · billed monthly to the card on file.` : `Billing is paused while the account is ${record.status.toLowerCase()}.`}
          </p>
          <ul className="space-y-2">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-[12px] text-foreground">
                <Check className="size-3.5 text-primary" aria-hidden />
                {feature}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setChanging(true)} className={`mt-auto self-start ${actionClass}`}>
            Change plan
          </button>
        </article>

        <div className="flex flex-col gap-4">
          <Panel title="Subscription details">
            <FieldRows
              rows={[
                { label: "Subscriber", value: `${record.name} · ${record.businessName}` },
                { label: "Plan", value: `${record.plan} · ${formatUsd(plan.price)}/month` },
                { label: "Started", value: formatDate(record.joinedAt) },
                { label: "Next renewal", value: billingActive ? formatDate(RENEWAL) : "Paused" },
                { label: "Payment method", value: "Visa ending 4242" },
                { label: "Plan catalogue", value: <Link href="/owner/subscriptions/plans" className="text-primary hover:underline">View all plans</Link> },
              ]}
            />
          </Panel>
          <Panel title="Current usage" aside={{ label: "October 2026" }}>
            <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
              <Usage label="Active event types" used={activeTypes} limit={plan.eventTypes} />
              <Usage label="Bookings this month" used={monthBookings} limit={plan.bookings} />
            </div>
          </Panel>
        </div>
      </div>

      <Panel title="Billing history" aside={{ label: "Subscription invoices · USD" }}>
       <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="h-[38px] border-b border-border bg-surface text-[10px] font-medium text-muted-foreground uppercase">
              <th className="pl-5 font-semibold">Invoice</th>
              <th className="font-semibold">Description</th>
              <th className="font-semibold">Date</th>
              <th className="font-semibold">Amount</th>
              <th className="pr-5 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="h-16 border-b border-border last:border-0">
                <td className="pl-5 text-[13px] font-semibold text-foreground">{invoice.id}</td>
                <td>
                  <p className="text-[13px] text-foreground">{record.plan} plan · monthly</p>
                  <p className="text-[11px] text-muted-foreground">{invoice.period}</p>
                </td>
                <td className="text-[12px] text-[#4b5468]">{formatDate(invoice.date)}</td>
                <td className="text-[13px] font-medium text-foreground tabular-nums">{formatUsd(plan.price)}</td>
                <td className="pr-5">
                  <StatusPill tone="success">Paid</StatusPill>
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-[12px] text-muted-foreground">
                  No invoices yet — the first one is issued on {formatDate(RENEWAL)}.
                </td>
              </tr>
            )}
          </tbody>
          </table></div>
      </Panel>

      {changing && (
        <ChangePlanDialog
          current={record.plan}
          activeTypes={activeTypes}
          onClose={() => setChanging(false)}
          onSave={(next) => {
            changePlan(record.id, next, record.plan);
            setChanging(false);
            showToast(`${record.name} moved from ${record.plan} to ${next} · effective immediately`);
          }}
        />
      )}
    </div>
  );
}

function Usage({ label, used, limit }: { label: string; used: number; limit: number | null }) {
  const percent = limit ? Math.min(100, Math.round((used / limit) * 100)) : 8;
  return (
    <div>
      <div className="flex items-center justify-between text-[12px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold text-foreground">
          {used} / {limit ?? "Unlimited"}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary-soft" role="progressbar" aria-label={label} aria-valuenow={used} aria-valuemax={limit ?? undefined}>
        <div className={`h-full rounded-full ${percent >= 90 ? "bg-warning" : "bg-primary"}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function ChangePlanDialog({ current, activeTypes, onClose, onSave }: { current: PlanName; activeTypes: number; onClose: () => void; onSave: (plan: PlanName) => void }) {
  const [plan, setPlan] = useState<PlanName>(current);
  const [error, setError] = useState<string>();
  return (
    <DialogShell
      title="Change plan"
      description="Applies immediately. The price difference is prorated on the next invoice."
      onClose={onClose}
      onSubmit={() => {
        if (plan === current) return setError("Choose a different plan.");
        if (activeTypes > plans[plan].eventTypes) return setError(`${plan} allows ${plans[plan].eventTypes} active event types; pause ${activeTypes - plans[plan].eventTypes} first.`);
        onSave(plan);
      }}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            Change plan
          </button>
        </>
      }
    >
      <FormField label="New plan" error={error}>
        {(field) => (
          <select
            {...field}
            value={plan}
            onChange={(event) => {
              setPlan(event.target.value as PlanName);
              setError(undefined);
            }}
            className={inputClass}
          >
            {planNames.map((name) => (
              <option key={name} value={name}>
                {name} · {formatUsd(plans[name].price)}/month{name === current ? " (current)" : ""}
              </option>
            ))}
          </select>
        )}
      </FormField>
    </DialogShell>
  );
}
