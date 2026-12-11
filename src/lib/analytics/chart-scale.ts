const STEPS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];


export function niceScale(maxValue: number, intervals: number) {
  const raw = Math.max(maxValue, 1) / intervals;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = (STEPS.find((s) => s * mag >= raw) ?? 10) * mag;
  const ticks = Array.from({ length: intervals + 1 }, (_, i) => step * (intervals - i));
  return { max: step * intervals, ticks };
}