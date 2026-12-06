import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  civilToLocalDate, formatPersianCivilRange, formatPersianDay, formatPersianMeetingRange,
  getPersianAvailabilityWindow, getPersianDateParts, getPersianMonthGrid,
  isCivilDate, isPersianLocale, localDateToCivil, resolvePersianBookingMonth, shiftCivilDate,
} from "../packages/lib/persianCalendar.ts";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const en = read("../packages/i18n/locales/en/common.json");
const fa = read("../packages/i18n/locales/fa/common.json");
const config = read("../i18n.json");
const tokens = (value) => (value.match(/\{\{[^{}]+\}\}|<\/?\d+>|\{[^{}]+\}/g) ?? []).sort();
assert(config.locale.targets.includes("fa"));
for (const [key, value] of Object.entries(fa)) {
  assert.equal(typeof en[key], "string", key);
  assert.equal(typeof value, "string", key);
  assert(value.trim(), key);
  assert.deepEqual(tokens(value), tokens(en[key]), key);
}
assert(Object.keys(fa).length >= 1004, "Persian coverage regressed");
for (const key of ["booking_confirmed", "booking_details", "reschedule_booking", "no_available_slots", "date_overrides_dialog_title", "no_availability_in_month"]) {
  assert(fa[key], key);
}
console.log("Persian locale:", Object.keys(fa).length, "/", Object.keys(en).length, "keys; interpolation validated");

assert.equal(new Intl.DateTimeFormat("fa-IR-u-ca-persian").resolvedOptions().calendar, "persian");
assert.deepEqual(getPersianDateParts("2025-03-20"), { year: 1403, month: 12, day: 30 });
assert.deepEqual(getPersianDateParts("2025-03-21"), { year: 1404, month: 1, day: 1 });
assert.equal(formatPersianDay("2026-03-21"), "۱");
assert.equal(getPersianMonthGrid("2024-03-01").dates.length, 29);
assert.equal(getPersianMonthGrid("2025-03-01").dates.length, 30);
assert.equal(getPersianMonthGrid("2026-03-21").padding, 0);
assert(!isCivilDate("2026-02-30"));
assert(isPersianLocale("fa-IR"));
assert(!isPersianLocale("ar"));
assert.equal(resolvePersianBookingMonth({ month: "2026-03", today: "2026-03-10" }), "2026-02-20");
assert.deepEqual(getPersianAvailabilityWindow("2026-03-25"), [
  "2026-03-20T00:00:00.000Z", "2026-04-22T00:00:00.000Z",
]);
let cursor = "2024-03-20";
for (let monthIndex = 0; monthIndex < 120; monthIndex++) {
  const grid = getPersianMonthGrid(cursor);
  const parts = getPersianDateParts(cursor);
  assert.equal(grid.dates[0], cursor);
  assert.equal(parts.day, 1);
  assert(grid.dates.length >= 29 && grid.dates.length <= 31);
  if (parts.month <= 6) assert.equal(grid.dates.length, 31);
  if (parts.month > 6 && parts.month <= 11) assert.equal(grid.dates.length, 30);
  assert.equal(grid.next, shiftCivilDate(grid.dates.at(-1), 1));
  assert.equal(grid.previous, shiftCivilDate(cursor, -1));
  assert.equal(localDateToCivil(civilToLocalDate(cursor)), cursor);
  for (const [index, day] of grid.dates.entries()) {
    assert.equal(getPersianDateParts(day).day, index + 1);
  }
  cursor = grid.next;
}
assert.match(formatPersianCivilRange("2025-03-20", "2025-03-21"), /اسفند/);
assert.match(formatPersianCivilRange("2025-03-20", "2025-03-21"), /فروردین/);
const start = "2025-03-20T21:00:00Z";
const end = "2025-03-20T22:00:00Z";
assert.match(formatPersianMeetingRange(start, end, "Asia/Tehran", false), /فروردین/);
assert.match(formatPersianMeetingRange(start, end, "UTC", false), /اسفند/);
console.log("Calendar: 120 consecutive Persian months, Nowruz, leap years, civil-date round trips, and recipient timezones passed.");
