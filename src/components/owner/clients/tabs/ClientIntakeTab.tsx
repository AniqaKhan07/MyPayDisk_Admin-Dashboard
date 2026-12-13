"use client";

import { Lock, Send, ShieldCheck } from "lucide-react";
import { useClient } from "@/components/owner/clients/ClientDetail";
import { TabHeading } from "@/components/owner/clients/client-ui";
import { FieldRows, formatDate, formatDateTime, primaryClass } from "@/components/owner/professionals/ui";
import { Panel, cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";

const steps = [
  { title: "Client completes intake", detail: "Professionals send their own intake form when a client books. Answers are encrypted and stored with that professional." },
  { title: "Owner requests access", detail: "If you need answers for a dispute or safety review, send a request with a reason. It is logged on the client's timeline." },
  { title: "Professional decides", detail: "The professional approves or declines. Approved access is read-only and expires after 7 days." },
] as const;

/** Figma "Client Details — Intake Information" (57:2527). */
export function ClientIntakeTab() {
  const { record, stats, openDialog } = useClient();
  const requested = record.intakeRequest.status === "requested";
  const forms = [...new Map(stats.sessions.map((event) => [event.professional, event])).values()];
  const firstForm = stats.sessions[0];

  return (
    <div className="space-y-5">
      <TabHeading title="Intake information" description="Intake answers belong to the professional who collected them. Owners see only that a form exists." />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_365px]">
        <section className={`flex flex-col items-center px-4 py-8 text-center sm:px-8 sm:py-10 ${cardClassName}`}>
          <span className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Lock className="size-7" aria-hidden />
          </span>
          <div className="mt-4">
            <StatusPill tone={requested ? "warning" : "lavender"}>{requested ? "Access requested" : "Restricted intake"}</StatusPill>
          </div>
          <h3 className="mt-3 text-[20px] leading-[1.45] font-semibold text-foreground">
            {requested ? "Waiting for the professional to respond" : "Intake answers are restricted"}
          </h3>
          <p className="mt-1 max-w-lg text-[12px] leading-[1.45] text-muted-foreground">
            {requested
              ? `You asked for access on ${formatDateTime(record.intakeRequest.at ?? new Date().toISOString())} ET: “${record.intakeRequest.reason}”. You will be notified when the professional approves or declines.`
              : `${record.name}'s answers are held by ${forms.length ? forms.map((event) => event.professional).join(", ") : "their professionals"}. Platform owners need the professional's approval to read them.`}
          </p>
          <button type="button" onClick={() => openDialog({ type: "intake" })} disabled={forms.length === 0} className={`mt-5 ${primaryClass}`}>
            <Send className="size-4" aria-hidden />
            {requested ? "Send another request" : "Request access from professional"}
          </button>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {forms.length === 0 ? "No intake forms yet: this client has not booked a session." : "Requests are delivered by email and in the professional's dashboard."}
          </p>
        </section>

        <Panel title="Intake summary">
          <FieldRows
            rows={[
              { label: "Forms on file", value: forms.length },
              { label: "First submitted", value: firstForm ? formatDate(firstForm.date) : "—" },
              { label: "Held by", value: forms.length ? forms.map((event) => event.professional).join(", ") : "—" },
              { label: "Answers", value: <StatusPill tone="lavender">Hidden from owners</StatusPill> },
              { label: "Access request", value: requested ? <StatusPill tone="warning">Pending</StatusPill> : "None" },
            ]}
          />
          <p className="mt-auto flex items-start gap-2 border-t border-border px-5 py-3 text-[11px] leading-[1.45] text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
            Permission boundary: owners can see form status and dates, never the answers, unless a professional shares them.
          </p>
        </Panel>
      </div>

      <Panel title="How intake access works">
        <ol className="grid grid-cols-1 gap-4 p-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-xl bg-surface p-4 ring-1 ring-border/70">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary text-[12px] font-semibold text-white">{index + 1}</span>
              <p className="mt-3 text-[13px] font-semibold text-foreground">{step.title}</p>
              <p className="mt-1 text-[11px] leading-[1.45] text-muted-foreground">{step.detail}</p>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
