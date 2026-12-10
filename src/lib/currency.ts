const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 120 → "$120.00", -60 → "-$60.00". All platform amounts are USD. */
export function formatUsd(amount: number): string {
  return usd.format(amount);
}
