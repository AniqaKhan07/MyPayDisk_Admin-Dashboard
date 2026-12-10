import type { ReactNode } from "react";

/**
 * Dot + label chip used across the Owner screens.
 * "positive" and "primary" match Figma 67:128 exactly; "neutral" follows the Figma prototype;
 * the other tones are inferred.
 */
export type PillTone = "positive" | "primary" | "lavender" | "success" | "warning" | "danger" | "info" | "neutral";

const toneClasses: Record<PillTone, { pill: string; dot: string }> = {
  positive: { pill: "bg-primary-soft text-success", dot: "bg-success" },
  primary: { pill: "bg-primary-soft text-primary", dot: "bg-primary" },
  /** Figma booking "Confirmed" pill: lavender fill, strong violet text. */
  lavender: { pill: "bg-primary-soft text-primary-strong", dot: "bg-primary-strong" },
  success: { pill: "bg-success-soft text-success", dot: "bg-success" },
  warning: { pill: "bg-warning-soft text-warning", dot: "bg-warning" },
  danger: { pill: "bg-danger-soft text-danger", dot: "bg-danger" },
  /** Calendar "Rescheduled" (inferred: Figma styles were rate-limited). */
  info: { pill: "bg-[#e0f2fe] text-[#075985]", dot: "bg-[#0284c7]" },
  neutral: { pill: "bg-surface text-[#4b5468] ring-1 ring-border", dot: "bg-[#8a93a6]" },
};

interface StatusPillProps {
  tone?: PillTone;
  children: ReactNode;
}

export function StatusPill({ tone = "neutral", children }: StatusPillProps) {
  const classes = toneClasses[tone];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-[5px] rounded-[5px] px-2 py-1 text-[11px] leading-[1.45] font-semibold whitespace-nowrap ${classes.pill}`}
    >
      <span className={`size-[5px] shrink-0 rounded-full ${classes.dot}`} aria-hidden />
      {children}
    </span>
  );
}
