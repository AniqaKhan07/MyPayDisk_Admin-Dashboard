import type { ReactNode } from "react";
import { figmaFrameUrl } from "@/config/figma-frames";
import type { FigmaFrameRef, PlaceholderSection } from "@/types/owner";

interface PlaceholderPanelProps {
  frame: FigmaFrameRef;
  sections?: readonly PlaceholderSection[];
  children?: ReactNode;
}

/** Marks a screen that is scaffolded but not yet built, with a link to its Figma frame. */
export function PlaceholderPanel({ frame, sections = [], children }: PlaceholderPanelProps) {
  return (
    <section className="rounded-xl border border-dashed border-border bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground">{frame.name}</p>
        <a
          href={figmaFrameUrl(frame)}
          target="_blank"
          rel="noreferrer"
          className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground hover:text-foreground"
        >
          Figma {frame.nodeId}
        </a>
      </div>

      {sections.length > 0 && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {sections.map((section) => (
            <div key={section.title} className="rounded-lg border border-border bg-background p-4">
              <p className="text-sm font-medium text-foreground">{section.title}</p>
              {section.description && (
                <p className="mt-1 text-xs text-muted-foreground">{section.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {children && <div className="mt-5">{children}</div>}
    </section>
  );
}
