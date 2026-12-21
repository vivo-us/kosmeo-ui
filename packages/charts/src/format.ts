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
 * A value axis label: compact (5M, 250K) when `scale` is 10,000 or more, so a
 * long number neither crowds the axis nor runs past the chart's edge, else in
 * full with `decimals` places; the tooltip keeps the exact value. An axis
 * passes its largest absolute value as `scale` so all its labels share one
 * form; without it, each value decides alone.
 */
export function formatAxisNumber(
  value: number,
  decimals?: number,
  scale = Math.abs(value)
): string {
  if (Math.abs(scale) < 10_000)
    // Ticks are round already: no default places forced onto them.
    return decimals === undefined
      ? value.toLocaleString()
      : formatNumber(value, decimals);
  return new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

const DAY = {
  year: "numeric",
  month: "short",
  day: "numeric",
} as const satisfies Intl.DateTimeFormatOptions;
const MINUTE = {
  ...DAY,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
} as const satisfies Intl.DateTimeFormatOptions;

const UTC_DAY = new Intl.DateTimeFormat("en-US", { ...DAY, timeZone: "UTC" });
const UTC_MINUTE = new Intl.DateTimeFormat("en-US", {
  ...MINUTE,
  timeZone: "UTC",
});
const LOCAL_DAY = new Intl.DateTimeFormat("en-US", DAY);
const LOCAL_MINUTE = new Intl.DateTimeFormat("en-US", MINUTE);

/**
 * A category label: "May 17, 2026", with the time when not midnight. A `date`
 * (`utc`) is read at its UTC midnight; a `timestamp` in the viewer's zone, as
 * a time axis shows it.
 */
export function formatDateLabel(at: number, utc: boolean): string {
  if (utc)
    return at % 86_400_000 === 0 ? UTC_DAY.format(at) : UTC_MINUTE.format(at);
  const local = new Date(at);
  const midnight =
    local.getHours() === 0 &&
    local.getMinutes() === 0 &&
    local.getSeconds() === 0 &&
    local.getMilliseconds() === 0;
  return (midnight ? LOCAL_DAY : LOCAL_MINUTE).format(at);
}
