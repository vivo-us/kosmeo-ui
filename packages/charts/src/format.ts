/** Decimal places a value that is not a whole number gets when none are set. */
export const DEFAULT_DECIMALS = 2;

/**
 * A number with `decimals` places, grouped for reading; "-" when empty.
 * Without `decimals`, a whole number has none and any other `DEFAULT_DECIMALS`.
 */
export function formatNumber(value: unknown, decimals?: number): string {
  if (value === null || value === undefined || value === "") return "-";
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  const places =
    decimals ?? (Number.isInteger(n) ? undefined : DEFAULT_DECIMALS);
  return n.toLocaleString(
    undefined,
    places === undefined
      ? undefined
      : { minimumFractionDigits: places, maximumFractionDigits: places }
  );
}

/**
 * A value axis label: from 10,000 up, compact (5M, 250K), so a long number
 * neither crowds the axis nor runs past the chart's edge; the tooltip keeps
 * the exact value.
 */
export function formatAxisNumber(value: number, decimals?: number): string {
  if (Math.abs(value) < 10_000)
    // Ticks are round already: no default places forced onto them.
    return decimals === undefined
      ? value.toLocaleString()
      : formatNumber(value, decimals);
  return new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

const UTC_DAY = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  year: "numeric",
  month: "short",
  day: "numeric",
});
const UTC_MINUTE = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** An instant as a category label: "May 17, 2026", with the time (UTC) when not midnight. */
export function formatDateLabel(at: number): string {
  return at % 86_400_000 === 0 ? UTC_DAY.format(at) : UTC_MINUTE.format(at);
}
