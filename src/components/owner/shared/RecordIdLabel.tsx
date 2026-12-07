import { Suspense } from "react";

async function RecordIdValue({ id }: { id: Promise<string> }) {
  return <>{decodeURIComponent(await id)}</>;
}

/**
 * Shows a route-param ID. With Cache Components, params are request-time data,
 * so the value streams in under Suspense while the rest of the page prerenders.
 */
export function RecordIdLabel({ id }: { id: Promise<string> }) {
  return (
    <span className="font-mono">
      ID:{" "}
      <Suspense fallback="…">
        <RecordIdValue id={id} />
      </Suspense>
    </span>
  );
}
