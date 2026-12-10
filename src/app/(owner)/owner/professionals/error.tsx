"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/owner/shared/StateViews";

export default function ProfessionalsError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title="We couldn't load the professionals"
      description="Professional records failed to load. Try again, or use Help → Reset demo data if saved professionals data is corrupted."
      action={
        <button type="button" onClick={retry} className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white">
          Try again
        </button>
      }
    />
  );
}
