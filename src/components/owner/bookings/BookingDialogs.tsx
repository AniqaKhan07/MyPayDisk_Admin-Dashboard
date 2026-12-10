"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CalendarCheck, CalendarClock, CalendarPlus, CalendarX, NotebookPen, PencilLine } from "lucide-react";
import {
  BOOKINGS_TODAY,
  cancellationCategories,
  changeRoles,
  type BookingSlot,
  type CancellationCategory,
  type ChangeRole,
} from "@/components/owner/bookings/bookings-data";
import {
  MIN_REASON,
  OPEN_HOURS_LABEL,
  formatSlot,
  reasonError,
  validateSlot,
  type BookingErrors,
  type BookingView,
  type BookingsStore,
  type CancelInput,
  type EditInput,
  type RescheduleInput,
} from "@/components/owner/bookings/use-bookings";
import { durationOptions, sessionModes, type CalendarEvent, type CalendarStatus, type SessionMode } from "@/components/owner/calendar/calendar-data";
import { parseTimeInput, toTimeInput } from "@/components/owner/calendar/calendar-utils";
import type { EventDraft } from "@/components/owner/calendar/use-calendar-state";
import { DialogShell, FormField, actionClass, dangerClass, inputClass, primaryClass } from "@/components/owner/professionals/ui";
import { formatUsd } from "@/lib/currency";
import type { IsoDate } from "@/lib/date-range";

const textareaClass = `${inputClass} h-auto min-h-[88px] py-2.5 leading-[1.5]`;

function ReasonField({ value, onChange, error, label = "Reason", placeholder }: { value: string; onChange: (value: string) => void; error?: string; label?: string; placeholder: string }) {
  return (
    <FormField label={label} error={error} hint={`At least ${MIN_REASON} characters · saved to the booking audit (${value.trim().length}/${MIN_REASON}).`}>
      {(props) => <textarea {...props} value={value} maxLength={400} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className={textareaClass} />}
    </FormField>
  );
}

function SlotFields({
  date,
  time,
  duration,
  errors,
  onDate,
  onTime,
  onDuration,
}: {
  date: string;
  time: string;
  duration: number;
  errors: BookingErrors;
  onDate: (value: string) => void;
  onTime: (value: string) => void;
  onDuration: (value: number) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <FormField label="Date" error={errors.date}>
        {(props) => <input {...props} type="date" min={BOOKINGS_TODAY} value={date} onChange={(event) => onDate(event.target.value)} className={inputClass} />}
      </FormField>
      <FormField label="Start time (ET)" error={errors.start}>
        {(props) => <input {...props} type="time" step={900} min="09:00" max="16:45" value={time} onChange={(event) => onTime(event.target.value)} className={inputClass} />}
      </FormField>
      <FormField label="Duration">
        {(props) => (
          <select {...props} value={duration} onChange={(event) => onDuration(Number(event.target.value))} className={inputClass}>
            {durationOptions.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} min
              </option>
            ))}
          </select>
        )}
      </FormField>
    </div>
  );
}

const Summary = ({ rows }: { rows: readonly [string, string][] }) => (
  <dl className="space-y-1.5 rounded-xl bg-surface/80 p-4 text-[12px] leading-[1.45]">
    {rows.map(([label, value]) => (
      <div key={label} className="flex gap-4">
        <dt className="w-[130px] shrink-0 text-muted-foreground">{label}</dt>
        <dd className="min-w-0 font-medium break-words text-foreground">{value}</dd>
      </div>
    ))}
  </dl>
);

/* ---------- New booking ---------- */

export function NewBookingDialog({ store, onClose, onCreate }: { store: BookingsStore; onClose: () => void; onCreate: (draft: EventDraft) => void }) {
  const bookablePros = store.professionals.filter((record) => record.status === "Active" && record.services.some((service) => service.active));
  const [professional, setProfessional] = useState("");
  const [service, setService] = useState("");
  const [client, setClient] = useState("");
  const [mode, setMode] = useState<SessionMode>("Video call");
  const [status, setStatus] = useState<CalendarStatus>("Confirmed");
  const [date, setDate] = useState<string>("2026-10-19");
  const [time, setTime] = useState("10:00");
  const [duration, setDuration] = useState(60);
  const [errors, setErrors] = useState<BookingErrors>({});

  const pro = bookablePros.find((record) => record.name === professional);
  const services = pro?.services.filter((item) => item.active) ?? [];
  const chosen = services.find((item) => item.name === service);
  const clientRecord = store.clients.find((record) => record.name === client);

  const submit = () => {
    const start = parseTimeInput(time);
    const draft: EventDraft = {
      kind: "session",
      professional,
      client,
      service,
      mode,
      status,
      date: date as IsoDate,
      start: start ?? Number.NaN,
      duration,
    };
    const found = validateSlot(draft, store.events);
    if (!found.client && clientRecord && clientRecord.status !== "Active" && clientRecord.status !== "Inactive") {
      found.client = `${clientRecord.name} is ${clientRecord.status.toLowerCase()}. Reactivate the account in Clients before booking.`;
    }
    setErrors(found);
    if (Object.keys(found).length === 0) onCreate(draft);
  };

  return (
    <DialogShell
      title="New booking"
      description={`Book a session on a professional's calendar. Hours ${OPEN_HOURS_LABEL}; professionals and clients can't be double-booked.`}
      onClose={onClose}
      onSubmit={submit}
      width={620}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            <CalendarPlus className="size-4" aria-hidden />
            Create booking
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Professional" error={errors.professional}>
          {(props) => (
            <select
              {...props}
              value={professional}
              onChange={(event) => {
                setProfessional(event.target.value);
                setService("");
              }}
              className={inputClass}
            >
              <option value="">Select a professional</option>
              {bookablePros.map((record) => (
                <option key={record.id} value={record.name}>
                  {record.name} · {record.specialty}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label="Appointment type" error={errors.service} hint={chosen ? `${formatUsd(chosen.price)} · ${chosen.duration} min · ${chosen.mode}` : undefined}>
          {(props) => (
            <select
              {...props}
              value={service}
              disabled={!pro}
              onChange={(event) => {
                setService(event.target.value);
                const next = services.find((item) => item.name === event.target.value);
                if (next) {
                  setDuration((durationOptions as readonly number[]).includes(next.duration) ? next.duration : 60);
                  setMode(next.mode);
                }
              }}
              className={`${inputClass} disabled:bg-surface disabled:text-muted-foreground`}
            >
              <option value="">{pro ? "Select a service" : "Choose a professional first"}</option>
              {services.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name} · {formatUsd(item.price)}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label="Client" error={errors.client}>
          {(props) => (
            <select {...props} value={client} onChange={(event) => setClient(event.target.value)} className={inputClass}>
              <option value="">Select a client</option>
              {store.clients.map((record) => (
                <option key={record.id} value={record.name}>
                  {record.name} · {record.id}
                  {record.status === "Active" ? "" : ` (${record.status})`}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Session">
            {(props) => (
              <select {...props} value={mode} onChange={(event) => setMode(event.target.value as SessionMode)} className={inputClass}>
                {sessionModes.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            )}
          </FormField>
          <FormField label="Status">
            {(props) => (
              <select {...props} value={status} onChange={(event) => setStatus(event.target.value as CalendarStatus)} className={inputClass}>
                <option>Confirmed</option>
                <option>Pending</option>
              </select>
            )}
          </FormField>
        </div>
      </div>
      <SlotFields date={date} time={time} duration={duration} errors={errors} onDate={setDate} onTime={setTime} onDuration={setDuration} />
    </DialogShell>
  );
}

/* ---------- Reschedule ---------- */

export function RescheduleDialog({
  view,
  events,
  onClose,
  onConfirm,
}: {
  view: BookingView;
  events: readonly CalendarEvent[];
  onClose: () => void;
  onConfirm: (input: RescheduleInput) => void;
}) {
  const { event } = view;
  const [date, setDate] = useState<string>(event.date);
  const [time, setTime] = useState(toTimeInput(event.start));
  const [duration, setDuration] = useState(event.duration);
  const [role, setRole] = useState<ChangeRole>("Client");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<BookingErrors>({});

  const start = parseTimeInput(time);
  const next: BookingSlot | null = start === null ? null : { date: date as IsoDate, start, duration };

  const submit = () => {
    const draft: EventDraft = { ...event, date: date as IsoDate, start: start ?? Number.NaN, duration };
    const found = validateSlot(draft, events, event.id);
    if (!found.start && !found.date && draft.date === event.date && draft.start === event.start && draft.duration === event.duration) {
      found.start = "Pick a different date or time to reschedule.";
    }
    const reasonProblem = reasonError(reason);
    if (reasonProblem) found.reason = reasonProblem;
    setErrors(found);
    if (Object.keys(found).length === 0 && next) onConfirm({ slot: next, role, reason });
  };

  return (
    <DialogShell
      title={`Reschedule ${view.id}`}
      description={`${view.service} · ${event.client} with ${event.professional}. The new time is checked against both calendars and ${OPEN_HOURS_LABEL}.`}
      onClose={onClose}
      onSubmit={submit}
      width={620}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Keep current time
          </button>
          <button type="submit" className={primaryClass}>
            <CalendarClock className="size-4" aria-hidden />
            Reschedule booking
          </button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface/80 p-4 text-[12px] leading-[1.45]">
        <div>
          <p className="text-muted-foreground">Current schedule</p>
          <p className="font-semibold text-foreground">{formatSlot(event)}</p>
        </div>
        <ArrowRight className="size-4 text-primary" aria-hidden />
        <div>
          <p className="text-muted-foreground">New schedule</p>
          <p className="font-semibold text-primary-strong">{next && date ? formatSlot(next) : "Pick a date and time"}</p>
        </div>
      </div>
      <SlotFields date={date} time={time} duration={duration} errors={errors} onDate={setDate} onTime={setTime} onDuration={setDuration} />
      <FormField label="Requested by" hint="Recorded on the reschedule history. Both parties are emailed the new time.">
        {(props) => (
          <select {...props} value={role} onChange={(item) => setRole(item.target.value as ChangeRole)} className={inputClass}>
            {changeRoles.map((option) => (
              <option key={option} value={option}>
                {option === "Owner" ? "Platform owner (you)" : option === "Client" ? `Client · ${event.client}` : `Professional · ${event.professional}`}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <ReasonField value={reason} onChange={setReason} error={errors.reason} placeholder="e.g. Client asked for a later slot because of work travel" />
      <p className="text-[11px] leading-[1.45] text-muted-foreground">
        Payment stays as is: {formatUsd(view.price)} {view.payment.status.toLowerCase()} · {view.chargeId}. No adjustment is made for a schedule change.
      </p>
    </DialogShell>
  );
}

/* ---------- Cancel ---------- */

export function CancelBookingDialog({ view, onClose, onConfirm }: { view: BookingView; onClose: () => void; onConfirm: (input: CancelInput) => void }) {
  const { event } = view;
  const [role, setRole] = useState<ChangeRole>("Client");
  const [category, setCategory] = useState<CancellationCategory>("Client requested cancellation");
  const [reason, setReason] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [errors, setErrors] = useState<BookingErrors>({});
  const balance = view.price - view.ownerRefunds.reduce((sum, item) => sum + item.amount, 0);
  const charged = view.payment.status === "Paid" && balance > 0;

  const submit = () => {
    const found: BookingErrors = {};
    const reasonProblem = reasonError(reason, "cancellation reason");
    if (reasonProblem) found.reason = reasonProblem;
    if (!acknowledged) found.acknowledge = "Confirm that both parties will be notified and the slot released.";
    setErrors(found);
    if (Object.keys(found).length === 0) onConfirm({ role, category, reason });
  };

  return (
    <DialogShell
      title={`Cancel ${view.id}?`}
      description="This cancels the appointment for the client and the professional, releases the time slot and settles the payment. It can't be undone."
      onClose={onClose}
      onSubmit={submit}
      width={600}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Keep booking
          </button>
          <button type="submit" className={dangerClass}>
            <CalendarX className="size-4" aria-hidden />
            Cancel booking
          </button>
        </>
      }
    >
      <Summary
        rows={[
          ["Appointment", `${view.service} · ${formatSlot(event)}`],
          ["Participants", `${event.client} with ${event.professional}`],
          ["Payment", `${formatUsd(view.price)} · ${view.payment.status} · ${view.chargeId}`],
          [
            "Refund outcome",
            charged
              ? balance < view.price
                ? `Remaining balance of ${formatUsd(balance)} to ${view.method} (${formatUsd(view.price - balance)} already refunded)`
                : `Full refund of ${formatUsd(view.price)} to ${view.method}`
              : view.ownerRefunds.length
                ? "No refund due · already refunded in full"
                : "No refund due · payment was not captured",
          ],
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Requested by">
          {(props) => (
            <select {...props} value={role} onChange={(item) => setRole(item.target.value as ChangeRole)} className={inputClass}>
              {changeRoles.map((option) => (
                <option key={option} value={option}>
                  {option === "Owner" ? "Platform owner (you)" : option === "Client" ? `Client · ${event.client}` : `Professional · ${event.professional}`}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label="Reason category">
          {(props) => (
            <select {...props} value={category} onChange={(item) => setCategory(item.target.value as CancellationCategory)} className={inputClass}>
              {cancellationCategories.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          )}
        </FormField>
      </div>
      <ReasonField value={reason} onChange={setReason} error={errors.reason} label="Cancellation reason" placeholder="e.g. Client is unwell and asked to cancel; no new slot wanted" />
      <div>
        <label className="flex items-start gap-2.5 text-[12px] leading-[1.45] text-foreground">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(item) => setAcknowledged(item.target.checked)}
            aria-invalid={Boolean(errors.acknowledge)}
            className="mt-0.5 size-4 accent-[var(--danger)]"
          />
          I understand {event.client} and {event.professional} will be notified, the slot is released and the outcome is logged.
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

/* ---------- Edit ---------- */

export function EditBookingDialog({ view, onClose, onSave }: { view: BookingView; onClose: () => void; onSave: (input: EditInput, summary: string) => void }) {
  const { event } = view;
  const services = useMemo(() => view.professional?.services.filter((item) => item.active || item.name === event.service) ?? [], [view.professional, event.service]);
  const [service, setService] = useState(event.service ?? "");
  const [mode, setMode] = useState<SessionMode>(event.mode ?? "Video call");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<BookingErrors>({});
  const nextPrice = services.find((item) => item.name === service)?.price ?? view.price;

  const submit = () => {
    const found: BookingErrors = {};
    const changes = [service !== event.service && `Appointment type ${event.service} → ${service}`, mode !== event.mode && `Session ${event.mode} → ${mode}`].filter(Boolean) as string[];
    if (changes.length === 0) found.service = "Change the appointment type or session before saving.";
    const reasonProblem = reasonError(reason, "reason for the change");
    if (reasonProblem) found.reason = reasonProblem;
    setErrors(found);
    if (Object.keys(found).length === 0) onSave({ service, mode, reason }, changes.join(" · "));
  };

  return (
    <DialogShell
      title={`Edit ${view.id}`}
      description="Change the appointment type or how the session takes place. To change the date or time, use Reschedule."
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            <PencilLine className="size-4" aria-hidden />
            Save changes
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Appointment type" error={errors.service} hint={nextPrice !== view.price ? `Price changes ${formatUsd(view.price)} → ${formatUsd(nextPrice)}; the payment record updates to match.` : undefined}>
          {(props) => (
            <select {...props} value={service} onChange={(item) => setService(item.target.value)} className={inputClass}>
              {services.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name} · {formatUsd(item.price)}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label="Session">
          {(props) => (
            <select {...props} value={mode} onChange={(item) => setMode(item.target.value as SessionMode)} className={inputClass}>
              {sessionModes.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          )}
        </FormField>
      </div>
      <ReasonField value={reason} onChange={setReason} error={errors.reason} label="Reason for the change" placeholder="e.g. Client asked to switch to a video call" />
    </DialogShell>
  );
}

/* ---------- Confirm a pending booking ---------- */

export function ConfirmBookingDialog({ view, onClose, onConfirm }: { view: BookingView; onClose: () => void; onConfirm: () => void }) {
  return (
    <DialogShell
      title={`Confirm ${view.id}?`}
      description="The pending request becomes a confirmed appointment on both calendars and the payment is captured."
      onClose={onClose}
      onSubmit={onConfirm}
      width={520}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Not now
          </button>
          <button type="submit" className={primaryClass}>
            <CalendarCheck className="size-4" aria-hidden />
            Confirm booking
          </button>
        </>
      }
    >
      <Summary
        rows={[
          ["Appointment", `${view.service} · ${formatSlot(view.event)}`],
          ["Participants", `${view.event.client} with ${view.event.professional}`],
          ["Payment", `${formatUsd(view.price)} · ${view.chargeId}`],
        ]}
      />
    </DialogShell>
  );
}

/* ---------- Internal note ---------- */

export function BookingNoteDialog({ view, onClose, onSave }: { view: BookingView; onClose: () => void; onSave: (text: string) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  return (
    <DialogShell
      title="Add internal note"
      description={`Visible to platform admins only, on ${view.id}'s audit. The client and professional don't see it.`}
      onClose={onClose}
      onSubmit={() => {
        const problem = reasonError(text, "note");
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
      <ReasonField value={text} onChange={setText} error={error} label="Note" placeholder="e.g. Called the client to confirm the new time" />
    </DialogShell>
  );
}
