export const toCurrency = (cents: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format((Number.isFinite(cents) ? cents : 0) / 100);

export const relativeTime = (ms: number) =>
  new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
    Math.round((ms - Date.now()) / 1000 / 60),
    "minute"
  );

export const uid = () => `${Math.random().toString(36).slice(2, 12)}${Date.now()}`;
