import type { ReactNode } from "react";

/**
 * Dot + label chip used across the Owner screens (Figma "Status": 5px radius, 8×4 padding, 11px semibold).
 *
 * Figma uses only three pill treatments on Dashboard → Payments & Refunds:
 * - lavender #ede9fe fill + #7c3aed text/dot — Active, Confirmed, Rescheduled, Paid/Succeeded, Completed,
 *   partial refunds (67:208, 57:949, 57:6979, 57:9257);
 * - grey #f5f7fa fill + #68738a text/dot — Pending, Pending verification, Inactive, Cancelled (67:230, 57:7035, 57:9296);
 * - grey #f5f7fa fill + #d34b55 text/dot — Failed (67:611, 57:9354).
 * "positive" is the dashboard trend chip (lavender fill, #159a63 text, 67:136).
 * "warning" has no Figma counterpart; it keeps the grey fill with amber text so it stays distinct.
 */
export type PillTone = "positive" | "primary" | "lavender" | "success" | "warning" | "danger" | "info" | "neutral";

const lavender = { pill: "bg-primary-soft text-primary", dot: "bg-primary" };

const toneClasses: Record<PillTone, { pill: string; dot: string }> = {
  positive: { pill: "bg-primary-soft text-success", dot: "bg-success" },
  primary: lavender,
  lavender,
  success: lavender,
  info: lavender,
  warning: { pill: "bg-surface text-warning", dot: "bg-warning" },
  danger: { pill: "bg-surface text-danger", dot: "bg-danger" },
  neutral: { pill: "bg-surface text-muted-foreground", dot: "bg-muted-foreground" },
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
