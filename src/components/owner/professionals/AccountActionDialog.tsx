"use client";

import { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import {
  professionalStatuses,
  statusTone,
  type ProfessionalRecord,
  type ProfessionalStatus,
} from "@/components/owner/professionals/professionals-data";
import { Avatar, DialogShell, FormField, actionClass, dangerClass, inputClass, primaryClass } from "@/components/owner/professionals/ui";
import { StatusPill } from "@/components/owner/shared/StatusPill";

export type AccountAction = "verify" | "suspend" | "reactivate" | "deactivate";

export const accountActions: Record<
  AccountAction,
  { label: string; target: ProfessionalStatus; title: string; description: string; destructive: boolean; confirm: string }
> = {
  verify: {
    label: "Verify & approve",
    target: "Active",
    title: "Approve professional",
    description: "Marks identity and business documents as reviewed. The professional's booking page goes live and they can accept paid bookings.",
    destructive: false,
    confirm: "Approve professional",
  },
  suspend: {
    label: "Suspend account",
    target: "Suspended",
    title: "Suspend account",
    description: "Hides the public booking page and blocks new bookings and payouts until the account is reactivated.",
    destructive: true,
    confirm: "Suspend account",
  },
  reactivate: {
    label: "Reactivate account",
    target: "Active",
    title: "Reactivate account",
    description: "Restores the booking page, new bookings and scheduled payouts.",
    destructive: false,
    confirm: "Reactivate account",
  },
  deactivate: {
    label: "Deactivate account",
    target: "Inactive",
    title: "Deactivate account",
    description: "Closes the account for new activity. History, payments and client records are kept and the account can be reactivated later.",
    destructive: true,
    confirm: "Deactivate account",
  },
};

/** Actions an owner can take from a status (the header shows the first as primary). */
export function availableActions(status: ProfessionalStatus): AccountAction[] {
  switch (status) {
    case "Pending verification":
      return ["verify", "deactivate"];
    case "Active":
      return ["suspend", "deactivate"];
    case "Suspended":
      return ["reactivate", "deactivate"];
    default:
      return ["reactivate"];
  }
}

export type AccountDialogMode = { type: "status" } | { type: "action"; action: AccountAction };

export interface AccountChange {
  action: AccountAction | "status";
  from: ProfessionalStatus;
  to: ProfessionalStatus;
  reason: string;
}

interface AccountActionDialogProps {
  record: ProfessionalRecord;
  mode: AccountDialogMode;
  upcomingBookings: number;
  onClose: () => void;
  onConfirm: (change: AccountChange) => void;
}

/**
 * Figma "Professional Status Change Modal" (57:4337) when `mode.type === "status"` and
 * "Professional Account Action Confirmation Modal" (57:4565) for a single action. In Figma the
 * controls are shown disabled (permission-gated); here the owner has full access, so they work.
 */
export function AccountActionDialog({ record, mode, upcomingBookings, onClose, onConfirm }: AccountActionDialogProps) {
  const options = professionalStatuses.filter((status) => status !== record.status);
  const [proposed, setProposed] = useState<ProfessionalStatus>(mode.type === "action" ? accountActions[mode.action].target : options[0]);
  const [reason, setReason] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [errors, setErrors] = useState<{ reason?: string; ack?: string }>({});

  const action = mode.type === "action" ? accountActions[mode.action] : null;
  const destructive = action ? action.destructive : proposed === "Suspended" || proposed === "Inactive";
  const reasonRequired = destructive || mode.type === "status";

  const submit = () => {
    const found: typeof errors = {};
    if (reasonRequired && reason.trim().length < 10) found.reason = "Add a reason of at least 10 characters. It is saved to the activity history.";
    if (destructive && !acknowledged) found.ack = "Confirm that you understand the impact.";
    setErrors(found);
    if (Object.keys(found).length) return;
    onConfirm({ action: mode.type === "action" ? mode.action : "status", from: record.status, to: proposed, reason: reason.trim() });
  };

  return (
    <DialogShell
      title={action ? action.title : "Change account status"}
      description={
        action
          ? `Confirm this account action for ${record.name}. It is applied immediately and logged in Activity History.`
          : `Move ${record.name} to a different account status. Owner changes are applied immediately and logged.`
      }
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <button type="button" onClick={onClose} className={actionClass}>
            Cancel
          </button>
          <button type="submit" className={destructive ? dangerClass : primaryClass}>
            {action ? action.confirm : "Confirm status change"}
          </button>
        </>
      }
    >
      {/* Affected professional */}
      <div className="flex items-center gap-3 rounded-xl bg-surface p-3.5 ring-1 ring-border">
        <Avatar name={record.name} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-foreground">{record.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {record.id} · {record.email}
          </p>
        </div>
        <StatusPill tone={statusTone[record.status]}>{record.status}</StatusPill>
      </div>

      {action ? (
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Proposed action</p>
          <p className="mt-1 flex items-center gap-2 text-[18px] leading-[1.45] font-semibold text-foreground">
            {action.label}
            <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
            <StatusPill tone={statusTone[action.target]}>{action.target}</StatusPill>
          </p>
          <p className="mt-1 text-[12px] leading-[1.45] text-muted-foreground">{action.description}</p>
        </div>
      ) : (
       <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-semibold text-foreground">Current status</p>
            <StatusPill tone={statusTone[record.status]}>{record.status}</StatusPill>
          </div>
          <FormField label="Proposed status">
            {(field) => (
              <select {...field} value={proposed} onChange={(event) => setProposed(event.target.value as ProfessionalStatus)} className={inputClass}>
                {options.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            )}
          </FormField>
        </div>
      )}

      <div className="rounded-xl border border-primary/15 bg-primary-soft/50 p-4">
        <p className="flex items-center gap-2 text-[12px] font-semibold text-primary-strong">
          <ShieldCheck className="size-4" aria-hidden />
          Authorized · Platform owner
        </p>
        <p className="mt-1 text-[11px] leading-[1.45] text-[#4b5468]">
          Your owner role can change professional account status. The professional is notified by email and the change is recorded with
          your name and reason.
        </p>
      </div>

      <FormField
        label={reasonRequired ? "Reason (required)" : "Note (optional)"}
        error={errors.reason}
        hint={reasonRequired ? "Visible to other owners in Activity History." : undefined}
      >
        {(field) => (
          <textarea
            {...field}
            rows={3}
            maxLength={240}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={destructive ? "e.g. Repeated chargebacks under review" : "e.g. Documents verified against business registry"}
            className={`${inputClass} h-auto py-2.5`}
          />
        )}
      </FormField>

      <div>
        <p className="text-[12px] font-semibold text-foreground">What stays the same</p>
        <ul className="mt-1.5 space-y-1 text-[11px] leading-[1.45] text-muted-foreground">
          <li>· Booking history and client records stay attached to the account.</li>
          <li>· Payments, refunds and the {record.plan} subscription are unchanged.</li>
          <li>
            · {upcomingBookings} upcoming {upcomingBookings === 1 ? "booking stays" : "bookings stay"} on the Platform Calendar for review.
          </li>
        </ul>
      </div>

      {destructive && (
        <div>
          <label className="flex items-start gap-2 text-[12px] leading-[1.45] text-foreground">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(event) => setAcknowledged(event.target.checked)}
              aria-invalid={Boolean(errors.ack)}
              className="mt-0.5 size-4 accent-[var(--danger)]"
            />
            I understand {record.name} will lose access to new bookings and payouts until reactivated.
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
