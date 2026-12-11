import type { StatusBreakdownItem } from "@/types/analytics";
import { BreakdownPanel } from "../BreakdownPanel";

interface Props {
  items: StatusBreakdownItem[];
  footnote: string;
}

export function StatusBreakdown({ items, footnote }: Props) {
  return (
    <BreakdownPanel
      title="Account status breakdown"
      rows={items.map((i) => ({ label: i.label, tag: "Snapshot", value: i.value }))}
      footnote={footnote}
    />
  );
}