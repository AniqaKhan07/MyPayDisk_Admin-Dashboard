import { activeSubscriptions } from "@/components/owner/dashboard/dashboard-data";
import { Panel } from "@/components/owner/shared/Panel";

/** Donut segment colours, darkest first (Figma: Scale / Growth / Solo share ellipses). */
const segmentColors = ["var(--primary)", "#a78bfa", "#ddd6fe"] as const;

function donutBackground(counts: readonly number[]): string {
  const total = counts.reduce((sum, count) => sum + count, 0);
  let start = 0;
  const stops = counts.map((count, index) => {
    const end = start + (count / total) * 100;
    const stop = `${segmentColors[index % segmentColors.length]} ${start}% ${end}%`;
    start = end;
    return stop;
  });
  return `conic-gradient(${stops.join(", ")})`;
}

/** Figma "Active subscriptions" (67:297): plan donut, Solo / Growth / Scale legend, legacy note. */
export function SubscriptionsPanel() {
  const counts = activeSubscriptions.legacy.map((plan) => plan.count);

  return (
    <Panel title="Active subscriptions" aside={{ label: `${activeSubscriptions.total} total` }}>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex justify-center">
          <div
            role="img"
            aria-label={`Legacy plan split: ${activeSubscriptions.legacy
              .map((plan) => `${plan.label} ${plan.count}`)
              .join(", ")}`}
            className="relative grid size-32 place-items-center rounded-full"
            style={{ background: donutBackground(counts) }}
          >
            <div className="grid size-[88px] place-items-center rounded-full bg-background text-center">
              <div>
                <p className="text-[23px] leading-[1.45] font-semibold text-foreground">{activeSubscriptions.total}</p>
                <p className="text-[9px] leading-[1.45] text-muted-foreground">active plans</p>
              </div>
            </div>
          </div>
        </div>

        <ul className="flex flex-col gap-2">
          {activeSubscriptions.plans.map((plan, index) => (
            <li key={plan} className="flex items-center gap-2 text-[11px] leading-[1.45]">
              <span
                className="size-[7px] shrink-0 rounded-full"
                style={{ background: segmentColors[index % segmentColors.length] }}
                aria-hidden
              />
              <span className="flex-1 text-foreground">{plan}</span>
              <span className="font-semibold text-muted-foreground">Unavailable</span>
              <span className="w-[83px] text-right text-[10px] text-muted-foreground">Pending mapping</span>
            </li>
          ))}
        </ul>

        <p className="text-[10px] leading-[1.45] text-muted-foreground">{activeSubscriptions.note}</p>
      </div>
    </Panel>
  );
}
