import { Fragment, type ReactNode } from "react";

export interface XLabel {
  text: string;

  at: number;
}

interface Props {
  yLabels: string[]; 
  xLabels: XLabel[];
  label: string;
 
  bare?: boolean;
  children: ReactNode;
}

const INSET_Y = 8;
const INSET_X = 12;
const posY = (f: number) => `calc(${INSET_Y}px + (100% - ${INSET_Y * 2}px) * ${f})`;
const posX = (f: number) => `calc(${INSET_X}px + (100% - ${INSET_X * 2}px) * ${f})`;

export function ChartFrame({ yLabels, xLabels, label, bare = false, children }: Props) {
  const last = Math.max(yLabels.length - 1, 1);

  return (
    <div role="img" aria-label={label}>
      <div className={`relative ml-10 h-44 sm:h-52 ${bare ? "" : "rounded-xl border border-chart-panel-border bg-chart-panel"}`}>
        {yLabels.map((text, i) => (
          <Fragment key={i}>
            <span
              aria-hidden
              className={`absolute inset-x-0 border-t ${bare ? "border-chart-panel-border" : "border-chart-panel-border/60"}`}
              style={{ top: posY(i / last) }}
            />
            <span
              aria-hidden
              className="absolute right-full mr-2 -translate-y-1/2 text-[11px] tabular-nums text-muted-foreground"
              style={{ top: posY(i / last) }}
            >
              {text}
            </span>
          </Fragment>
        ))}
        <div className="absolute" style={{ inset: `${INSET_Y}px ${INSET_X}px` }}>
          {children}
        </div>
      </div>

      <div aria-hidden className="relative ml-10 mt-2 h-4">
        {xLabels.map((l) => (
          <span
            key={l.text}
            className="absolute -translate-x-1/2 whitespace-nowrap text-[10px] sm:text-[11px] text-muted-foreground"
            style={{ left: posX(l.at) }}
          >
            {l.text}
          </span>
        ))}
      </div>
    </div>
  );
}