import { bookingTrend } from "@/components/owner/dashboard/dashboard-data";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";

/** Plot geometry from Figma 67:342: 162px tall, 128px bar range, 13px date row + 5px gap. */
const BAR_RANGE = 128;
const AXIS_TOP = 16;
const AXIS_BOTTOM = 18;

/** Figma "Booking trend" (67:326): 7-day bar chart of platform bookings. */
export function BookingTrendPanel() {
  return (
    <Panel title="Booking trend" aside={{ label: "Last 7 days" }}>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-2xl leading-[1.45] font-semibold text-foreground">{bookingTrend.total}</p>
          <p className="text-[11px] leading-[1.45] text-muted-foreground">total bookings</p>
          <StatusPill tone="positive">{bookingTrend.change}</StatusPill>
        </div>

        <div className="flex gap-3">
          {/* Y axis */}
          <div className="relative h-[162px] w-6 shrink-0 text-[9px] leading-[1.45] text-muted-foreground">
            {bookingTrend.ticks.map((tick) => (
              <span
                key={tick}
                className="absolute right-0 -translate-y-1/2"
                style={{ top: AXIS_TOP + (1 - tick / bookingTrend.max) * BAR_RANGE }}
              >
                {tick}
              </span>
            ))}
          </div>

          {/* Plot */}
          <div className="relative h-[162px] flex-1">
            <div
              className="absolute inset-x-0 flex flex-col justify-between"
              style={{ top: AXIS_TOP, bottom: AXIS_BOTTOM }}
              aria-hidden
            >
              {bookingTrend.ticks.map((tick) => (
                <div key={tick} className="h-px bg-border" />
              ))}
            </div>

           <ol className="absolute inset-0 flex items-end justify-between gap-1.5 sm:gap-3" aria-label="Bookings per day">
              {bookingTrend.days.map((day) => (
                <li key={day.label} className="flex max-w-[76px] flex-1 flex-col items-center gap-[5px]">
                  <span className="text-[10px] leading-[1.45] font-semibold text-foreground">{day.value}</span>
                  <span
                    className="w-full rounded-md bg-linear-to-t from-primary to-[#a78bfa]"
                    style={{ height: (day.value / bookingTrend.max) * BAR_RANGE }}
                    aria-hidden
                  />
                  <span className="text-[9px] leading-[1.45] whitespace-nowrap text-muted-foreground">{day.label}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <p className="flex items-center gap-1.5 text-[10px] leading-[1.45] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden />
          {bookingTrend.legend}
        </p>
      </div>
    </Panel>
  );
}
