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

/** Accept only actual Gregorian civil dates; never parse localized display labels. */
export function isCivilDate(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    civilDate(value);
    return true;
  } catch {
    return false;
  }
}

/** Resolve the booker's Persian month without overloading its YYYY-MM route key. */
export function resolvePersianBookingMonth({
  month, selectedDate, today, explicitAnchor,
}: {
  month?: string | null;
  selectedDate?: string | null;
  today: string;
  explicitAnchor?: string | null;
}): string {
  if (!isCivilDate(today)) throw new RangeError("Invalid current civil date");
  if (isCivilDate(explicitAnchor)) return getPersianMonthGrid(explicitAnchor).dates[0];
  if (isCivilDate(selectedDate)) {
    const first = getPersianMonthGrid(selectedDate).dates[0];
    if (!month || selectedDate.slice(0, 7) === month || first.slice(0, 7) === month) return first;
  }
  if (!month || month === today.slice(0, 7)) return getPersianMonthGrid(today).dates[0];
  const anchor = month + "-25";
  return getPersianMonthGrid(isCivilDate(anchor) ? anchor : today).dates[0];
}

/** UTC envelope covers the entire civil month in any supported IANA timezone.
 *  Returned slots must still be filtered by exact Gregorian civil day in the UI.
 */
export function getPersianAvailabilityWindow(anchor: string): [string, string] {
  const { dates } = getPersianMonthGrid(anchor);
  return [
    shiftCivilDate(dates[0], -1) + "T00:00:00.000Z",
    shiftCivilDate(dates[dates.length - 1], 2) + "T00:00:00.000Z",
  ];
}

/** Display only: date range expressed in a specified calendar without shifting the civil days. */
export function formatPersianCivilRange(start: string, end: string): string {
  const formatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "UTC", year: "numeric", month: "long", day: "numeric",
  });
  return formatter.formatRange(civilDate(start), civilDate(end));
}

/** Format the actual meeting instants in the recipient's timezone, including cross-midnight meetings. */
export function formatPersianMeetingRange(
  start: Date | string, end: Date | string, timeZone: string, hour12: boolean
): string {
  const formatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone, dateStyle: "long", timeStyle: "short", hour12,
  });
  return formatter.formatRange(typeof start === "string" ? new Date(start) : start, typeof end === "string" ? new Date(end) : end);
}

export function formatPersianTime(instant: Date, timeZone: string, hour12: boolean): string {
  return new Intl.DateTimeFormat("fa-IR", { timeZone, hour: "numeric", minute: "2-digit", hour12 }).format(instant);
}
