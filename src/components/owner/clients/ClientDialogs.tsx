"use client";

import { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { clientSegments, clientStatusTone, type ClientRecord, type ClientSegment } from "@/components/owner/clients/clients-data";
import {
  clientActions,
  validateClient,
  validateClientProfile,
  type ClientAction,
  type ClientDraft,
  type ClientProfileDraft,
  type FieldErrors,
} from "@/components/owner/clients/use-clients";
import { Avatar, DialogShell, FormField, actionClass, dangerClass, inputClass, primaryClass } from "@/components/owner/professionals/ui";
import { StatusPill } from "@/components/owner/shared/StatusPill";

const MIN_REASON = 10;
const timezones = ["America/New_York", "America/Chicago", "America/Denver", "America/Phoenix", "America/Los_Angeles", "Europe/London"] as const;

function ClientChip({ record }: { record: ClientRecord }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-surface p-3.5 ring-1 ring-border">
      <Avatar name={record.name} size={40} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-foreground">{record.name}</p>
        <p className="truncate text-[11px] text-muted-foreground">
          {record.id} · {record.email}
        </p>
      </div>
      <StatusPill tone={clientStatusTone[record.status]}>{record.status}</StatusPill>
    </div>
  );
}

function ReasonField({
  label,
  value,
  onChange,
  error,
  placeholder,
  hint,
  max = 280,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder: string;
  hint: string;
  max?: number;
}) {
  return (
    <FormField label={label} error={error} hint={`${hint} ${value.trim().length}/${max}`}>
      {(field) => (
        <textarea
          {...field}
          rows={3}
          maxLength={max}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`${inputClass} h-auto py-2.5`}
        />
      )}
    </FormField>
  );
}

/* ---------- Add client ---------- */

const EMPTY_CLIENT: ClientDraft = { name: "", email: "", phone: "", location: "", segment: "" };

export function AddClientDialog({
  records,
  onClose,
  onCreate,
}: {
  records: readonly ClientRecord[];
  onClose: () => void;
  onCreate: (draft: ClientDraft) => void;
}) {
  const [draft, setDraft] = useState<ClientDraft>(EMPTY_CLIENT);
  const [errors, setErrors] = useState<FieldErrors>({});
  const set = (patch: Partial<ClientDraft>) => setDraft((previous) => ({ ...previous, ...patch }));

  return (
    <DialogShell
      title="Add client"
      description="Creates a client account and emails them a link to set a password. Duplicate emails are blocked."
      onClose={onClose}
      onSubmit={() => {
        const found = validateClient(draft, records);
        setErrors(found);
        if (Object.keys(found).length === 0) onCreate(draft);
      }}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            Add client
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Full name" error={errors.name} className="sm:col-span-2">
          {(field) => <input {...field} autoFocus value={draft.name} onChange={(event) => set({ name: event.target.value })} placeholder="e.g. Nora Bennett" className={inputClass} />}
        </FormField>
        <FormField label="Email" error={errors.email} className="sm:col-span-2">
          {(field) => (
            <input {...field} type="email" value={draft.email} onChange={(event) => set({ email: event.target.value })} placeholder="name@email.com" className={inputClass} />
          )}
        </FormField>
        <FormField label="Phone (optional)" error={errors.phone}>
          {(field) => <input {...field} type="tel" value={draft.phone} onChange={(event) => set({ phone: event.target.value })} placeholder="+1 (555) 010-0100" className={inputClass} />}
        </FormField>
        <FormField label="Location (optional)" error={errors.location}>
          {(field) => <input {...field} value={draft.location} onChange={(event) => set({ location: event.target.value })} placeholder="City, State" className={inputClass} />}
        </FormField>
        <FormField label="Segment" hint="Defaults to New." className="sm:col-span-2">
          {(field) => (
            <select {...field} value={draft.segment} onChange={(event) => set({ segment: event.target.value as ClientSegment | "" })} className={inputClass}>
              <option value="">New (default)</option>
              {clientSegments
                .filter((segment) => segment !== "New")
                .map((segment) => (
                  <option key={segment}>{segment}</option>
                ))}
            </select>
          )}
        </FormField>
      </div>
    </DialogShell>
  );
}

/* ---------- Edit profile ---------- */

export function EditClientDialog({
  record,
  records,
  onClose,
  onSave,
}: {
  record: ClientRecord;
  records: readonly ClientRecord[];
  onClose: () => void;
  onSave: (draft: ClientProfileDraft, changed: string[]) => void;
}) {
  const [draft, setDraft] = useState<ClientProfileDraft>({
    email: record.email,
    phone: record.phone === "Not provided" ? "" : record.phone,
    location: record.location === "Not provided" ? "" : record.location,
    timezone: record.timezone,
    segments: record.segments,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const set = (patch: Partial<ClientProfileDraft>) => setDraft((previous) => ({ ...previous, ...patch }));

  const submit = () => {
    const found = validateClientProfile(draft, records, record.id);
    setErrors(found);
    if (Object.keys(found).length) return;
    const changed = [
      draft.email.trim().toLowerCase() !== record.email && "email",
      draft.phone.trim() !== record.phone && "phone",
      draft.location.trim() !== record.location && "location",
      draft.timezone !== record.timezone && "time zone",
      [...draft.segments].sort().join() !== [...record.segments].sort().join() && "segments",
    ].filter((item): item is string => Boolean(item));
    onSave(draft, changed);
  };

  return (
    <DialogShell
      title="Edit client profile"
      description={`Update ${record.name}'s contact details and segments. Changes are logged in the Activity Timeline.`}
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            Save changes
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Full name" hint="Names link the client to bookings; ask the client to change it from their account." className="sm:col-span-2">
          {(field) => <input {...field} value={record.name} readOnly className={`${inputClass} bg-surface text-muted-foreground`} />}
        </FormField>
        <FormField label="Email" error={errors.email} className="sm:col-span-2">
          {(field) => <input {...field} type="email" value={draft.email} onChange={(event) => set({ email: event.target.value })} className={inputClass} />}
        </FormField>
        <FormField label="Phone" error={errors.phone}>
          {(field) => <input {...field} type="tel" value={draft.phone} onChange={(event) => set({ phone: event.target.value })} className={inputClass} />}
        </FormField>
        <FormField label="Location" error={errors.location}>
          {(field) => <input {...field} value={draft.location} onChange={(event) => set({ location: event.target.value })} className={inputClass} />}
        </FormField>
        <FormField label="Time zone" className="sm:col-span-2">
          {(field) => (
            <select {...field} value={draft.timezone} onChange={(event) => set({ timezone: event.target.value })} className={inputClass}>
              {[...new Set([record.timezone, ...timezones])].map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          )}
        </FormField>
      </div>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold text-foreground">Segments</legend>
        <div className="flex flex-wrap gap-2">
          {clientSegments.map((segment) => {
            const checked = draft.segments.includes(segment);
            return (
              <label
                key={segment}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold ring-1 transition ${
                  checked ? "bg-primary-soft text-primary-strong ring-primary/30" : "bg-background text-muted-foreground ring-border hover:text-foreground"
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => set({ segments: checked ? draft.segments.filter((item) => item !== segment) : [...draft.segments, segment] })}
                />
                {segment}
              </label>
            );
          })}
        </div>
      </fieldset>
    </DialogShell>
  );
}

/* ---------- Suspend / Restrict / Reactivate ---------- */

export function ClientStatusDialog({
  record,
  action,
  upcomingBookings,
  onClose,
  onConfirm,
}: {
  record: ClientRecord;
  action: ClientAction;
  upcomingBookings: number;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const config = clientActions[action];
  const [reason, setReason] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [errors, setErrors] = useState<{ reason?: string; ack?: string }>({});

  const submit = () => {
    const found: typeof errors = {};
    if (reason.trim().length < MIN_REASON) found.reason = `Add a reason of at least ${MIN_REASON} characters. It is saved to the Activity Timeline.`;
    if (config.destructive && !acknowledged) found.ack = "Confirm that you understand the impact on this client.";
    setErrors(found);
    if (Object.keys(found).length === 0) onConfirm(reason.trim());
  };

  return (
    <DialogShell
      title={config.title}
      description={`Confirm this account action for ${record.name}. It applies immediately and is logged with your name and reason.`}
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={config.destructive ? dangerClass : primaryClass}>
            {config.label}
          </button>
        </>
      }
    >
      <ClientChip record={record} />
      <div>
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Proposed action</p>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-[18px] leading-[1.45] font-semibold text-foreground">
          {config.label}
          <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
          <StatusPill tone={clientStatusTone[config.target]}>{config.target}</StatusPill>
        </p>
        <p className="mt-1 text-[12px] leading-[1.45] text-muted-foreground">{config.description}</p>
      </div>
      <div className="rounded-xl border border-primary/15 bg-primary-soft/50 p-4">
        <p className="flex items-center gap-2 text-[12px] font-semibold text-primary-strong">
          <ShieldCheck className="size-4" aria-hidden />
          Authorized · Platform owner
        </p>
        <p className="mt-1 text-[11px] leading-[1.45] text-[#4b5468]">The client is notified by email. Professionals they book with see the new status on upcoming sessions.</p>
      </div>
      <ReasonField
        label="Reason (required)"
        value={reason}
        onChange={setReason}
        error={errors.reason}
        hint="Minimum 10 characters, visible to other owners."
        placeholder={config.destructive ? "e.g. Two failed payments in 30 days" : "e.g. Outstanding balance settled with support"}
      />
      <div>
        <p className="text-[12px] font-semibold text-foreground">What stays the same</p>
        <ul className="mt-1.5 space-y-1 text-[11px] leading-[1.45] text-muted-foreground">
          <li>· Booking history, payments and refunds stay attached to the account.</li>
          <li>· Intake answers remain held by the client&apos;s professionals.</li>
          <li>
            · {upcomingBookings} upcoming {upcomingBookings === 1 ? "booking stays" : "bookings stay"} on the Platform Calendar for review.
          </li>
        </ul>
      </div>
      {config.destructive && (
        <div>
          <label className="flex items-start gap-2 text-[12px] leading-[1.45] text-foreground">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(event) => setAcknowledged(event.target.checked)}
              aria-invalid={Boolean(errors.ack)}
              className="mt-0.5 size-4 accent-[var(--danger)]"
            />
            I understand {record.name} will be {action === "suspend" ? "blocked from booking and paying" : "limited to upfront-paid bookings"} until reactivated.
          </label>
          {errors.ack && (
            <p role="alert" className="mt-1 text-[11px] text-danger">
              {errors.ack}
            </p>
          )}
        </div>
      )}
    </DialogShell>
  );
}

/* ---------- Internal owner note ---------- */

export function OwnerNoteDialog({ record, onClose, onSave }: { record: ClientRecord; onClose: () => void; onSave: (note: string) => void }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();
  return (
    <DialogShell
      title="Add internal owner note"
      description="Only platform owners can see internal notes. Clients and professionals never do."
      onClose={onClose}
      onSubmit={() => {
        const message = note.trim().length < MIN_REASON ? `Write at least ${MIN_REASON} characters.` : undefined;
        setError(message);
        if (!message) onSave(note.trim());
      }}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            Save note
          </button>
        </>
      }
    >
      <ClientChip record={record} />
      <ReasonField
        label="Note"
        value={note}
        onChange={setNote}
        error={error}
        max={500}
        hint="Saved to the Activity Timeline with your name."
        placeholder="e.g. Called about the failed card; client will update payment details by Friday."
      />
    </DialogShell>
  );
}

/* ---------- Intake access request (Figma "Request access from professional") ---------- */

export function IntakeRequestDialog({
  record,
  professionals,
  onClose,
  onSend,
}: {
  record: ClientRecord;
  professionals: readonly string[];
  onClose: () => void;
  onSend: (professional: string, reason: string) => void;
}) {
  const [professional, setProfessional] = useState(professionals[0] ?? "");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  return (
    <DialogShell
      title="Request intake access"
      description="The professional who holds the intake answers decides whether to share them. You are notified when they respond."
      onClose={onClose}
      onSubmit={() => {
        const found: FieldErrors = {};
        if (!professional) found.professional = "Choose the professional who holds the intake.";
        if (reason.trim().length < MIN_REASON) found.reason = `Explain why you need access (at least ${MIN_REASON} characters).`;
        setErrors(found);
        if (Object.keys(found).length === 0) onSend(professional, reason.trim());
      }}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" disabled={professionals.length === 0} className={primaryClass}>
            Send request
          </button>
        </>
      }
    >
      <ClientChip record={record} />
      <FormField label="Professional" error={errors.professional}>
        {(field) => (
          <select {...field} value={professional} onChange={(event) => setProfessional(event.target.value)} className={inputClass}>
            {professionals.length === 0 && <option value="">No professionals booked yet</option>}
            {professionals.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
      </FormField>
      <ReasonField
        label="Reason for access (required)"
        value={reason}
        onChange={setReason}
        error={errors.reason}
        hint="Shared with the professional and logged."
        placeholder="e.g. Reviewing a dispute about session suitability"
      />
    </DialogShell>
  );
}
