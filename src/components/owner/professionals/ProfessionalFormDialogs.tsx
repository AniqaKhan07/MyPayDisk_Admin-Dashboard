"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  planNames,
  plans,
  sessionModes,
  specialties,
  type PlanName,
  type ProfessionalRecord,
  type ProfessionalService,
  type ServiceMode,
} from "@/components/owner/professionals/professionals-data";
import { DialogShell, FormField, actionClass, inputClass, primaryClass } from "@/components/owner/professionals/ui";
import {
  validateInvite,
  validateProfile,
  type FieldErrors,
  type InviteDraft,
  type ProfileDraft,
} from "@/components/owner/professionals/use-professionals";
import { formatUsd } from "@/lib/currency";

/** "Invite professional" — not a Figma frame; follows the 568px dialog pattern of 57:4513. */
export function InviteProfessionalDialog({
  records,
  onClose,
  onInvite,
}: {
  records: readonly ProfessionalRecord[];
  onClose: () => void;
  onInvite: (draft: InviteDraft) => void;
}) {
  const [draft, setDraft] = useState<InviteDraft>({ name: "", email: "", businessName: "", specialty: "", plan: "Pro", phone: "", location: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const set = <K extends keyof InviteDraft>(key: K, value: InviteDraft[K]) => setDraft((previous) => ({ ...previous, [key]: value }));

  const submit = () => {
    const found = validateInvite(draft, records);
    setErrors(found);
    if (Object.keys(found).length === 0) onInvite(draft);
  };

  return (
    <DialogShell
      title="Invite professional"
      description="Sends an onboarding invite. The account starts as Pending verification until you approve their documents."
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={primaryClass}>
            Send invite
          </button>
        </>
      }
    >
     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Full name" error={errors.name} className="col-span-2">
          {(field) => <input {...field} autoFocus value={draft.name} onChange={(event) => set("name", event.target.value)} placeholder="e.g. Riley Carter" className={inputClass} />}
        </FormField>
        <FormField label="Work email" error={errors.email}>
          {(field) => <input {...field} type="email" value={draft.email} onChange={(event) => set("email", event.target.value)} placeholder="name@practice.com" className={inputClass} />}
        </FormField>
        <FormField label="Phone (optional)" error={errors.phone}>
          {(field) => <input {...field} type="tel" value={draft.phone} onChange={(event) => set("phone", event.target.value)} placeholder="+1 (555) 555-0100" className={inputClass} />}
        </FormField>
        <FormField label="Business / practice" error={errors.businessName}>
          {(field) => <input {...field} value={draft.businessName} onChange={(event) => set("businessName", event.target.value)} className={inputClass} />}
        </FormField>
        <FormField label="Location (optional)">
          {(field) => <input {...field} value={draft.location} onChange={(event) => set("location", event.target.value)} placeholder="City, State" className={inputClass} />}
        </FormField>
        <FormField label="Specialty" error={errors.specialty}>
          {(field) => (
            <select {...field} value={draft.specialty} onChange={(event) => set("specialty", event.target.value as InviteDraft["specialty"])} className={inputClass}>
              <option value="">Select a specialty</option>
              {specialties.map((specialty) => (
                <option key={specialty}>{specialty}</option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label="Plan">
          {(field) => (
            <select {...field} value={draft.plan} onChange={(event) => set("plan", event.target.value as PlanName)} className={inputClass}>
              {planNames.map((plan) => (
                <option key={plan} value={plan}>
                  {plan} · {formatUsd(plans[plan].price)}/mo
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>
    </DialogShell>
  );
}

/** "Edit profile": contact details plus services & rates (event types). */
export function EditProfileDialog({
  record,
  records,
  onClose,
  onSave,
}: {
  record: ProfessionalRecord;
  records: readonly ProfessionalRecord[];
  onClose: () => void;
  onSave: (draft: ProfileDraft) => void;
}) {
  const [draft, setDraft] = useState<ProfileDraft>({
    email: record.email,
    phone: record.phone,
    businessName: record.businessName,
    specialty: record.specialty,
    location: record.location,
    services: record.services.map((service) => ({ ...service })),
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const set = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => setDraft((previous) => ({ ...previous, [key]: value }));
  const setService = (index: number, patch: Partial<ProfessionalService>) =>
    set(
      "services",
      draft.services.map((service, position) => (position === index ? { ...service, ...patch } : service)),
    );

  const submit = () => {
    const found = validateProfile(draft, records, record.id);
    setErrors(found);
    if (Object.keys(found).length === 0) onSave(draft);
  };

  return (
    <DialogShell
      width={680}
      title={`Edit ${record.name}`}
      description="Update contact details, services and rates. Changes apply to the public booking page right away."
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
     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Email" error={errors.email}>
          {(field) => <input {...field} type="email" value={draft.email} onChange={(event) => set("email", event.target.value)} className={inputClass} />}
        </FormField>
        <FormField label="Phone" error={errors.phone}>
          {(field) => <input {...field} type="tel" value={draft.phone} onChange={(event) => set("phone", event.target.value)} className={inputClass} />}
        </FormField>
        <FormField label="Business / practice" error={errors.businessName}>
          {(field) => <input {...field} value={draft.businessName} onChange={(event) => set("businessName", event.target.value)} className={inputClass} />}
        </FormField>
        <FormField label="Location" error={errors.location}>
          {(field) => <input {...field} value={draft.location} onChange={(event) => set("location", event.target.value)} className={inputClass} />}
        </FormField>
        <FormField label="Specialty" error={errors.specialty} className="col-span-2">
          {(field) => (
            <select {...field} value={draft.specialty} onChange={(event) => set("specialty", event.target.value as ProfileDraft["specialty"])} className={inputClass}>
              {specialties.map((specialty) => (
                <option key={specialty}>{specialty}</option>
              ))}
            </select>
          )}
        </FormField>
      </div>

      <fieldset>
        <legend className="flex w-full items-center justify-between text-xs font-semibold text-foreground">
          Services &amp; rates
        </legend>
        {errors.services && (
          <p role="alert" className="mt-1 text-[11px] text-danger">
            {errors.services}
          </p>
        )}
       <div className="mt-2 space-y-2 overflow-x-auto [&>div]:min-w-[540px]">
          <div className="grid grid-cols-[minmax(0,1fr)_88px_96px_116px_32px] gap-2 px-1 text-[10px] font-medium text-muted-foreground uppercase">
            <span>Service</span>
            <span>Minutes</span>
            <span>Price (USD)</span>
            <span>Type</span>
            <span className="sr-only">Remove</span>
          </div>
          {draft.services.map((service, index) => (
            <div key={index} className="grid grid-cols-[minmax(0,1fr)_88px_96px_116px_32px] items-start gap-2">
              <ServiceInput
                label={`Service ${index + 1} name`}
                error={errors[`service-${index}-name`]}
                value={service.name}
                onChange={(value) => setService(index, { name: value })}
              />
              <ServiceInput
                label={`Service ${index + 1} minutes`}
                type="number"
                error={errors[`service-${index}-duration`]}
                value={String(service.duration)}
                onChange={(value) => setService(index, { duration: Number(value) })}
              />
              <ServiceInput
                label={`Service ${index + 1} price`}
                type="number"
                error={errors[`service-${index}-price`]}
                value={String(service.price)}
                onChange={(value) => setService(index, { price: value === "" ? Number.NaN : Number(value) })}
              />
              <select
                aria-label={`Service ${index + 1} type`}
                value={service.mode}
                onChange={(event) => setService(index, { mode: event.target.value as ServiceMode })}
                className={inputClass}
              >
                {sessionModes.map((mode) => (
                  <option key={mode}>{mode}</option>
                ))}
              </select>
              <button
                type="button"
                aria-label={`Remove ${service.name || `service ${index + 1}`}`}
                onClick={() => set("services", draft.services.filter((_, position) => position !== index))}
                className="flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set("services", [...draft.services, { name: "", duration: 60, price: 0, mode: "Video call", active: true }])}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-semibold text-primary hover:bg-primary-soft"
          >
            <Plus className="size-3.5" aria-hidden />
            Add service
          </button>
        </div>
      </fieldset>
    </DialogShell>
  );
}

function ServiceInput({
  label,
  value,
  onChange,
  error,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: "text" | "number";
}) {
  return (
    <div>
      <input
        aria-label={label}
        aria-invalid={Boolean(error)}
        type={type}
        min={type === "number" ? 0 : undefined}
        value={type === "number" && value === "NaN" ? "" : value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
      {error && (
        <p role="alert" className="mt-1 text-[10px] leading-[1.3] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
