import type { ComponentPropsWithoutRef, ReactNode } from "react";

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function SurfaceCard({ className, ...props }: ComponentPropsWithoutRef<"section">) {
  return (
    <section
      className={cx(
        "overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-card-from to-card-to shadow-card",
        className,
      )}
      {...props}
    />
  );
}

interface SurfaceCardHeaderProps {
  title: ReactNode;
  icon?: ReactNode;
  aside?: ReactNode;
}

export function SurfaceCardHeader({ title, icon, aside }: SurfaceCardHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
      <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
        {icon}
        {title}
      </h2>
      {aside}
    </div>
  );
}

export function SurfaceCardFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 border-t border-border px-5 py-3 text-xs text-muted-foreground sm:px-6">
      {children}
    </div>
  );
}