"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import {
  clients,
  durationOptions,
  professionals,
  sessionModes,
  type CalendarEvent,
  type CalendarEventKind,
  type CalendarStatus,
  type SessionMode,
} from "@/components/owner/calendar/calendar-data";
import { formatLongDate, formatTimeRange, parseTimeInput, toTimeInput } from "@/components/owner/calendar/calendar-utils";
import { validateDraft, type EventDraft, type ValidationErrors } from "@/components/owner/calendar/use-calendar-state";
import { isIsoDate, type IsoDate } from "@/lib/date-range";

export type EventFormMode =
  | { type: "create"; kind: CalendarEventKind; date: IsoDate; start: number }
  | { type: "reschedule"; event: CalendarEvent };

interface EventFormDialogProps {
  mode: EventFormMode;
  events: readonly CalendarEvent[];
  onCancel: () => void;
  onSubmit: (draft: EventDraft) => void;
}

const fieldClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-[13px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger";

/** Create a session / time block, or reschedule an existing booking (validated, no double booking). */
export function EventFormDialog({ mode, events, onCancel, onSubmit }: EventFormDialogProps) {
  const titleId = useId();
  const firstFieldRef = useRef<HTMLSelectElement & HTMLInputElement>(null);
  const source = mode.type === "reschedule" ? mode.event : null;

  const [kind, setKind] = useState<CalendarEventKind>(source?.kind ?? (mode.type === "create" ? mode.kind : "session"));
  const [professional, setProfessional] = useState(source?.professional ?? "");
  const [client, setClient] = useState(source?.client ?? "");
  const [service, setService] = useState(source?.service ?? "");
  const [sessionMode, setSessionMode] = useState<SessionMode>(source?.mode ?? "Video call");
  const [status, setStatus] = useState<CalendarStatus>("Confirmed");
  const [date, setDate] = useState<string>(source?.date ?? (mode.type === "create" ? mode.date : ""));
  const [time, setTime] = useState(toTimeInput(source?.start ?? (mode.type === "create" ? mode.start : 540)));
  const [duration, setDuration] = useState<number>(source?.duration ?? 60);
  const [note, setNote] = useState(source?.note ?? "");
  const [errors, setErrors] = useState<ValidationErrors>({});

  const proServices = professionals.find((entry) => entry.name === professional)?.services ?? [];

  useEffect(() => {
    firstFieldRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const start = parseTimeInput(time);
    const draft: EventDraft = source
      ? { ...source, date: date as IsoDate, start: start ?? Number.NaN, duration, status: source.kind === "block" ? "Confirmed" : "Rescheduled" }
      : {
          kind,
          professional,
          date: date as IsoDate,
          start: start ?? Number.NaN,
          duration,
          status: kind === "block" ? "Confirmed" : status,
          ...(kind === "session" ? { client, service, mode: sessionMode } : { note: note.trim() }),
        };
    if (!isIsoDate(draft.date)) draft.date = "" as IsoDate;
    const found = validateDraft(draft, events, source?.id);
    if (source && !found.start && draft.date === source.date && draft.start === source.start && draft.duration === source.duration) {
      found.start = "Pick a different date or time to reschedule.";
    }
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(draft);
  };

  const title = source
    ? `Reschedule ${source.id}`
    : kind === "block"
      ? "Block time"
      : "Schedule session";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        noValidate
        onSubmit={submit}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-background p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-foreground">
              {title}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {source
                ? `${source.kind === "block" ? "Time block" : source.service} · ${source.professional} · currently ${formatLongDate(source.date)}, ${formatTimeRange(source)}`
                : "Owner-created entries appear on the professional's calendar immediately. Hours: 9:00 AM – 5:00 PM ET."}
            </p>
          </div>
          <button type="button" onClick={onCancel} aria-label="Close" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="size-4" aria-hidden />
          </button>
        </div>

        {!source && (
          <div role="radiogroup" aria-label="Entry type" className="mt-5 inline-flex rounded-lg bg-surface p-1 ring-1 ring-border">
            {(["session", "block"] as const).map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={kind === option}
                onClick={() => {
                  setKind(option);
                  setErrors({});
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  kind === option ? "bg-background text-primary-strong shadow-card" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option === "session" ? "Session" : "Time block"}
              </button>
            ))}
          </div>
        )}

       <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {!source && (
            <Field label="Professional" error={errors.professional} className="sm:col-span-2">
              {(id, describedBy) => (
                <select
                  ref={firstFieldRef}
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={Boolean(errors.professional)}
                  value={professional}
                  onChange={(event) => {
                    setProfessional(event.target.value);
                    setService("");
                  }}
                  className={fieldClass}
                >
                  <option value="">Select a professional</option>
                  {professionals.map((entry) => (
                    <option key={entry.name}>{entry.name}</option>
                  ))}
                </select>
              )}
            </Field>
          )}

          {!source && kind === "session" && (
            <>
              <Field label="Service" error={errors.service}>
                {(id, describedBy) => (
                  <select
                    id={id}
                    aria-describedby={describedBy}
                    aria-invalid={Boolean(errors.service)}
                    value={service}
                    disabled={!professional}
                    onChange={(event) => setService(event.target.value)}
                    className={`${fieldClass} disabled:bg-surface disabled:text-muted-foreground`}
                  >
                    <option value="">{professional ? "Select a service" : "Choose a professional first"}</option>
                    {proServices.map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Client" error={errors.client}>
                {(id, describedBy) => (
                  <select
                    id={id}
                    aria-describedby={describedBy}
                    aria-invalid={Boolean(errors.client)}
                    value={client}
                    onChange={(event) => setClient(event.target.value)}
                    className={fieldClass}
                  >
                    <option value="">Select a client</option>
                    {clients.map((entry) => (
                      <option key={entry.name}>{entry.name}</option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Session type">
                {(id) => (
                  <select id={id} value={sessionMode} onChange={(event) => setSessionMode(event.target.value as SessionMode)} className={fieldClass}>
                    {sessionModes.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Status">
                {(id) => (
                  <select id={id} value={status} onChange={(event) => setStatus(event.target.value as CalendarStatus)} className={fieldClass}>
                    <option>Confirmed</option>
                    <option>Pending</option>
                  </select>
                )}
              </Field>
            </>
          )}

          {!source && kind === "block" && (
            <Field label="Reason" error={errors.note} className="sm:col-span-2">
              {(id, describedBy) => (
                <input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={Boolean(errors.note)}
                  value={note}
                  maxLength={60}
                  placeholder="e.g. Clinic maintenance"
                  onChange={(event) => setNote(event.target.value)}
                  className={fieldClass}
                />
              )}
            </Field>
          )}

          <Field label="Date" error={errors.date}>
            {(id, describedBy) => (
              <input
                ref={source ? firstFieldRef : undefined}
                id={id}
                type="date"
                aria-describedby={describedBy}
                aria-invalid={Boolean(errors.date)}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className={fieldClass}
              />
            )}
          </Field>
          <Field label="Start time (ET)" error={errors.start}>
            {(id, describedBy) => (
              <input
                id={id}
                type="time"
                step={900}
                min="09:00"
                max="16:30"
                aria-describedby={describedBy}
                aria-invalid={Boolean(errors.start)}
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className={fieldClass}
              />
            )}
          </Field>
          <Field label="Duration" className="sm:col-span-2">
            {(id) => (
              <select id={id} value={duration} onChange={(event) => setDuration(Number(event.target.value))} className={fieldClass}>
                {durationOptions.map((minutes) => (
                  <option key={minutes} value={minutes}>
                    {minutes < 60 ? `${minutes} min` : `${minutes / 60} hr${minutes > 60 ? "s" : ""}`.replace("1.5 hrs", "1 hr 30 min")}
                  </option>
                ))}
              </select>
            )}
          </Field>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-strong">
            {source ? "Save new time" : kind === "block" ? "Block time" : "Schedule session"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  error,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: (id: string, describedBy: string | undefined) => ReactNode;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-foreground">
        {label}
      </label>
      {children(id, error ? errorId : undefined)}
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-[11px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
