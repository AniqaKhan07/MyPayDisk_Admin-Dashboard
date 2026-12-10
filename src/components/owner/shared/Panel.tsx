import Link from "next/link";
import type { ReactNode } from "react";

/** White → slate gradient card: 16px radius, white/80 border, soft violet elevation (Figma 67:129). */
export const cardClassName =
  "rounded-2xl border border-white/80 bg-linear-to-r from-card-from to-card-to shadow-card";

interface PanelProps {
  title: string;
  /** Right side of the 58px heading: a link (`href`) or plain muted text. */
  aside?: { label: string; href?: string };
  className?: string;
  children: ReactNode;
}

/** Titled dashboard panel — Figma "Panel heading" is 58px tall with 20px side padding. */
export function Panel({ title, aside, className = "", children }: PanelProps) {
  return (
    <section className={`flex flex-col overflow-hidden ${cardClassName} ${className}`}>
      <div className="flex h-[58px] shrink-0 items-center justify-between gap-3 border-b border-border/80 px-5">
        <h2 className="text-[15px] leading-[1.45] font-semibold text-foreground">{title}</h2>
        {aside &&
          (aside.href ? (
            <Link href={aside.href} className="text-[11px] leading-[1.45] font-medium text-primary hover:underline">
              {aside.label}
            </Link>
          ) : (
            <span className="text-[11px] leading-[1.45] text-muted-foreground">{aside.label}</span>
          ))}
      </div>
      {children}
    </section>
  );
}
