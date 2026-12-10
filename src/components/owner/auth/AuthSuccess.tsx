import type { ReactNode } from "react";
import { Check } from "lucide-react";

interface AuthSuccessProps {
  /** Small line above (57:175) or below (57:221) the icon. */
  kicker?: string;
  title: string;
  message?: ReactNode;
  details?: ReactNode;
  /** Bordered lavender note box (Figma "Resend note"). */
  note?: ReactNode;
  action: ReactNode;
}

/** Figma "Reset success" (57:176 / 57:216): 80px check badge, title, copy, note box, primary action. */
export function AuthSuccess({ kicker, title, message, details, note, action }: AuthSuccessProps) {
  return (
    <div className="text-center">
      <span className="mx-auto grid size-20 place-items-center rounded-full bg-primary-soft ring-8 ring-primary-soft/50">
        <span className="grid size-14 place-items-center rounded-full bg-linear-to-br from-primary to-primary-strong text-white shadow-lg shadow-primary/30">
          <Check className="size-[30px]" strokeWidth={2.5} aria-hidden />
        </span>
      </span>

      {kicker && (
        <p className="mt-6 text-xs font-semibold tracking-[0.12em] text-primary-strong uppercase">{kicker}</p>
      )}
      <h1 className={`${kicker ? "mt-2" : "mt-6"} text-[25px] leading-[1.45] font-semibold tracking-tight text-foreground`}>
        {title}
      </h1>
      {message && <p className="mt-3 text-[17px] leading-[1.45] text-foreground">{message}</p>}
      {details && <p className="mt-2 text-[15px] leading-[1.45] text-muted-foreground">{details}</p>}
      {note && (
        <div className="mt-6 rounded-xl border border-primary/15 bg-primary-soft/60 px-3.5 py-2.5 text-[13px] leading-[1.45] text-foreground">
          {note}
        </div>
      )}
      <div className="mt-6">{action}</div>
    </div>
  );
}
