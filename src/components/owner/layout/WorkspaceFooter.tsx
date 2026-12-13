"use client";

import { Suspense, useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import { InfoDialog } from "@/components/owner/shared/InfoDialog";
import { BRAND_NAME } from "@/config/owner-nav";

type FooterDialog = "privacy" | "help" | null;

const linkClass = "hover:text-foreground hover:underline";

/* In pages (aur sub-pages) par page ka apna ReportFooter hai, is liye yahan kuch nahi dikhana. */
const REPORT_PAGES = [
  "/owner/analytics",
  "/owner/reports",
  "/owner/subscriptions",
  "/owner/plans",
  "/owner/activity-logs",
  "/owner/settings",
  "/owner/admin-access",
  "/owner/access-denied",
];

/**
 * Figma "Workspace footer" (67:667). There are no Privacy / Help center pages yet, so both
 * open an in-place dialog instead of linking to a route that would 404.
 */
export function WorkspaceFooter() {
  return (
    <Suspense fallback={null}>
      <RoutedFooter />
    </Suspense>
  );
}

/**
 * Pathname is unknown while prerendering dynamic detail routes (Cache Components), so it is read
 * inside Suspense — same pattern as SidebarNav — instead of blocking the whole layout.
 */
function RoutedFooter() {
  const pathname = usePathname();
  if (!pathname || REPORT_PAGES.some((path) => pathname.startsWith(path))) return null;
  return <FooterContent />;
}

function FooterContent() {
  const [dialog, setDialog] = useState<FooterDialog>(null);
  const close = useCallback(() => setDialog(null), []);

  return (
    <footer className="flex flex-wrap items-center justify-between gap-2 px-4 pt-1 pb-6 text-[10px] leading-[1.45] text-subtle-foreground sm:px-8">
      <p>© 2026 {BRAND_NAME} · Owner-only workspace · All amounts in USD</p>
      <p className="flex items-center gap-1">
        <button type="button" onClick={() => setDialog("privacy")} className={linkClass}>
          Privacy
        </button>
        <span aria-hidden>·</span>
        <button type="button" onClick={() => setDialog("help")} className={linkClass}>
          Help center
        </button>
      </p>

      <InfoDialog open={dialog === "privacy"} title="Privacy" onClose={close}>
        <p>
          This owner workspace is in demo mode. Nothing you do here is sent to a server: date filters, search history,
          the export log and the demo sign-in are saved only in this browser&apos;s local storage.
        </p>
        <p>
          You can clear all of it at any time from <span className="font-medium text-foreground">Help (?) → Reset demo
          data</span> in the top bar.
        </p>
      </InfoDialog>

      <InfoDialog open={dialog === "help"} title="Help center" onClose={close}>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Press <kbd className="rounded bg-muted px-1.5 py-0.5 font-sans text-foreground">⌘ K</kbd> (or Ctrl + K) to
            search professionals, clients, bookings, payments and pages.
          </li>
          <li>Use the date presets or Custom Range on the dashboard; your choice is remembered.</li>
          <li>Export report downloads the current dashboard snapshot as a CSV file.</li>
          <li>Rows in the dashboard lists open the matching professional, client, booking or payment.</li>
        </ul>
      </InfoDialog>
    </footer>
  );
}
