import type { WaterfallStep } from "@/types/analytics";
import { ChartFrame } from "./ChartFrame";

interface Props {
  steps: WaterfallStep[];
  intervals?: number;
  ariaLabel: string;
}

type Segment = WaterfallStep & { lo: number; hi: number; level: number };

const BAR_W = 48;

const display = (s: WaterfallStep) => (s.kind === "total" ? String(s.value) : `${s.value > 0 ? "+" : "−"}${Math.abs(s.value)}`);

export function WaterfallChart({ steps, intervals = 4, ariaLabel }: Props) {
  const segments = steps.reduce<Segment[]>((result, step) => {
    const start = result.at(-1)?.level ?? 0;
    const level = step.kind === "total" ? step.value : start + step.value;
    return [
      ...result,
      {
        ...step,
        lo: step.kind === "total" ? 0 : Math.min(start, level),
        hi: step.kind === "total" ? step.value : Math.max(start, level),
        level,
      },
    ];
  }, []);

  const peak = Math.max(...segments.map((s) => s.hi));
  const unit = intervals * 10;
  const max = Math.ceil(peak / unit) * unit;
  const ticks = Array.from({ length: intervals + 1 }, (_, i) => String((max * (intervals - i)) / intervals));
  const xLabels = steps.map((s, i) => ({ text: s.label, at: (i + 0.5) / steps.length }));
  const summary = `${ariaLabel}: ${steps.map((s) => `${s.label} ${display(s)}`).join(", ")}`;

  return (
    <ChartFrame bare yLabels={ticks} xLabels={xLabels} label={summary}>
      <div className="flex size-full">
        {segments.map((s, i) => (
          <div key={s.label} className="relative flex-1">
            <div
              className="absolute left-1/2 -translate-x-1/2 rounded-[3px]"
              style={{
                width: BAR_W,
                bottom: `${(s.lo / max) * 100}%`,
                height: `${((s.hi - s.lo) / max) * 100}%`,
                minHeight: 2,
                background: s.color,
              }}
            >
              <span className="absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap text-[11px] font-medium tabular-nums text-primary">
                {display(s)}
              </span>
            </div>

            {i < segments.length - 1 && (
              <span
                aria-hidden
                className="absolute h-px bg-muted-foreground/40"
                style={{ bottom: `${(s.level / max) * 100}%`, left: `calc(50% + ${BAR_W / 2}px)`, width: `calc(100% - ${BAR_W}px)` }}
              />
            )}
          </div>
        ))}
      </div>
    </ChartFrame>
  );
}