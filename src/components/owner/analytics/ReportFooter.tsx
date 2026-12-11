interface Props {
  /** Shortcut for the right text: "Last updated: …". */
  lastUpdated?: string;
  left?: string;
  right?: string;
}

export function ReportFooter({
  lastUpdated,
  left = "Reporting workspace · Sample data · Not connected to live records",
  right,
}: Props) {
  return (
    <footer className="flex flex-wrap justify-between gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
      <span>{left}</span>
      <span>{right ?? (lastUpdated ? `Last updated: ${lastUpdated}` : null)}</span>
    </footer>
  );
}