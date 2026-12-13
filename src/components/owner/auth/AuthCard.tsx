import type { ReactNode } from "react";

interface AuthCardProps {
  title?: string;
  description?: ReactNode;
  children: ReactNode;
  /** Supporting action under the form (Figma "Supporting action"). */
  footer?: ReactNode;
}

/** Figma "Authentication card" (57:27): 468px white card, 40px padding, centred heading. */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <section className="rounded-3xl border border-white/80 bg-background p-10 shadow-[0_24px_60px_-24px_rgb(76_29_149/0.35)] max-sm:p-6">
      {(title || description) && (
        <header className="mb-7 text-center">
          {title && <h1 className="text-2xl leading-[1.45] font-semibold tracking-tight text-foreground sm:text-[27px]">{title}</h1>}
          {description && <p className="mx-auto mt-2.5 max-w-[360px] text-[15px] leading-[1.5] text-muted-foreground">{description}</p>}
        </header>
      )}
      {children}
      {footer && <div className="mt-7 text-center text-[15px] leading-[1.45] text-muted-foreground">{footer}</div>}
    </section>
  );
}

/** Inline error / info banner shown above the form fields. */
export function AuthAlert({ tone = "danger", children }: { tone?: "danger" | "info"; children: ReactNode }) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`mb-5 rounded-xl px-3.5 py-2.5 text-[13px] leading-[1.45] ${
        tone === "danger" ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary-strong"
      }`}
    >
      {children}
    </div>
  );
}
