"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleHelp, RotateCcw } from "lucide-react";
import { ConfirmModal } from "@/components/owner/shared/ConfirmModal";
import { resetOwnerStorage } from "@/lib/owner-storage";
import { useDismiss } from "@/lib/use-dismiss";

/** Figma "circle-help" (67:93): shortcuts and a reset for the locally saved demo state. */
export function HelpMenu() {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open && !confirming, close);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Help"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value);
          setResetDone(false);
        }}
        className="grid rounded-md text-muted-foreground hover:text-foreground"
      >
        <CircleHelp className="size-[18px]" aria-hidden />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Help"
          className="fixed inset-x-4 top-[76px] z-30 rounded-lg border border-border bg-background p-3 text-foreground shadow-lg sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-72"
        >
          <p className="text-xs font-semibold">Keyboard shortcuts</p>
          <dl className="mt-2 space-y-1.5 text-[11px]">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Search the platform</dt>
              <dd><kbd className="rounded bg-muted px-1.5 py-0.5 font-sans">⌘ K</kbd></dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Close menus and dialogs</dt>
              <dd><kbd className="rounded bg-muted px-1.5 py-0.5 font-sans">Esc</kbd></dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-border pt-3">
            <p className="text-xs font-semibold">Demo data</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Filters, search history, exports, demo accounts and sign-in are saved in this browser until the backend is ready.
            </p>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="mt-2.5 flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-[11px] font-medium hover:border-danger hover:text-danger"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Reset demo data
            </button>
            {resetDone && (
              <p role="status" className="mt-2 text-[11px] text-success">
                Saved data cleared. Seed data restored.
              </p>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirming}
        title="Reset demo data?"
        description="This clears saved filters, search history, the export log, registered demo accounts and the sign-in from this browser."
        confirmLabel="Reset"
        tone="danger"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          resetOwnerStorage();
          setConfirming(false);
          setResetDone(true);
          router.refresh();
        }}
      />
    </div>
  );
}
