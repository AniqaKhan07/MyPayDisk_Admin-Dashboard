"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/owner/shared/StateViews";

/** Figma: "Owner Dashboard — Data Error" (57:994). */
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title="We couldn't load the dashboard"
      description="Platform data failed to load. Try again in a moment."
      action={
        <button
          type="button"
          onClick={retry}
          className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white"
        >
          Try again
        </button>
      }
    />
  );
}
