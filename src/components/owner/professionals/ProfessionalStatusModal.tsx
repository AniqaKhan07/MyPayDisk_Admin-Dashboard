"use client";

import { ConfirmModal } from "@/components/owner/shared/ConfirmModal";

export type ProfessionalAccountAction = "activate" | "suspend" | "deactivate";

const copy: Record<ProfessionalAccountAction, { title: string; confirm: string; danger: boolean }> = {
  activate: { title: "Activate this professional?", confirm: "Activate", danger: false },
  suspend: { title: "Suspend this professional?", confirm: "Suspend", danger: true },
  deactivate: { title: "Deactivate this account?", confirm: "Deactivate", danger: true },
};

interface ProfessionalStatusModalProps {
  open: boolean;
  action: ProfessionalAccountAction;
  professionalName: string;
  onConfirm: (action: ProfessionalAccountAction) => void;
  onCancel: () => void;
}

/** Figma: "Professional Status Change Modal" / "Professional Account Action Confirmation Modal". */
export function ProfessionalStatusModal({
  open,
  action,
  professionalName,
  onConfirm,
  onCancel,
}: ProfessionalStatusModalProps) {
  const { title, confirm, danger } = copy[action];
  return (
    <ConfirmModal
      open={open}
      title={title}
      description={`This changes account access for ${professionalName}.`}
      confirmLabel={confirm}
      tone={danger ? "danger" : "default"}
      onConfirm={() => onConfirm(action)}
      onCancel={onCancel}
    />
  );
}
