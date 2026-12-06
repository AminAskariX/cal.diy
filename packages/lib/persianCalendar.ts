// Civil-date adapters only: booking payloads and slot keys remain Gregorian ISO.
const persianParts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric",
});
const persianFull = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "UTC", year: "numeric", month: "long", day: "numeric", weekday: "long",
});
const persianMonth = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "UTC", year: "numeric", month: "long",
});
const gregorianMonth = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {
  timeZone: "UTC", year: "numeric", month: "long",
});
const number = new Intl.NumberFormat("fa-IR", { useGrouping: false });

export function isPersianLocale(locale?: string): boolean {
  return (locale ?? "").toLowerCase().split("-")[0] === "fa";
}

function civilDate(iso: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new RangeError("Expected Gregorian YYYY-MM-DD");
  const date = new Date(iso + "T00:00:00.000Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== iso) {
    throw new RangeError("Invalid Gregorian civil date");
  }
  return date;
}

export function getPersianDateParts(iso: string) {
  const parts = persianParts.formatToParts(civilDate(iso));
  const read = (type: "year" | "month" | "day") => Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

export function formatPersianDate(iso: string): string {
  return persianFull.format(civilDate(iso));
}

export function formatPersianDay(iso: string): string {
  return number.format(getPersianDateParts(iso).day);
}

export function formatGregorianMonthForPersian(iso: string): string {
  return gregorianMonth.format(civilDate(iso));
}

export function formatPersianMonthSpan(first: string, last: string): string {
  const a = persianMonth.format(civilDate(first));
  const b = persianMonth.format(civilDate(last));
  return a === b ? a : a + " – " + b;
}

/** A Gregorian civil day, not a timestamp in the booking timezone. */
export function shiftCivilDate(iso: string, days: number): string {
  const date = civilDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatPersianMonth(iso: string): string {
  return persianMonth.format(civilDate(iso));
}

/** Generate exactly one Persian month containing the supplied Gregorian day. */
export function getPersianMonthGrid(anchor: string) {
  const current = getPersianDateParts(anchor);
  const first = shiftCivilDate(anchor, 1 - current.day);
  const dates: string[] = [];
  for (let offset = 0; offset < 32; offset++) {
    const iso = shiftCivilDate(first, offset);
    const parts = getPersianDateParts(iso);
    if (parts.year !== current.year || parts.month !== current.month) break;
    dates.push(iso);
  }
  const last = dates[dates.length - 1];
  if (!last || dates.length < 29 || dates.length > 31) throw new RangeError("Invalid Persian month");
  return {
    dates,
    padding: (civilDate(first).getUTCDay() + 1) % 7, // Saturday = 0
    previous: shiftCivilDate(first, -1),
    next: shiftCivilDate(last, 1),
  };
}

/** For native DatePicker values, preserve local civil day, not UTC timestamp. */
export function localDateToCivil(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

export function civilToLocalDate(iso: string): Date {
  const date = civilDate(iso);
  const local = new Date(0);
  local.setHours(0, 0, 0, 0);
  local.setFullYear(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return local;
}
