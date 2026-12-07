const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/** Empty week grid — events get placed here once booking data is wired in. */
export function CalendarWeekView() {
  return (
    <div className="grid grid-cols-7 overflow-hidden rounded-xl border border-border bg-border gap-px">
      {weekdays.map((day) => (
        <div key={day} className="min-h-64 bg-background p-3">
          <p className="text-xs font-medium text-muted-foreground">{day}</p>
        </div>
      ))}
    </div>
  );
}
