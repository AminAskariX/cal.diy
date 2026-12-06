// Only used by the isolated Vitest harness; production components are not replaced.
import React from "react";
import type { Dayjs } from "dayjs";

export default function classNames(...values: unknown[]): string {
  return values.filter(Boolean).join(" ");
}

export function useLocale() {
  return { t: (key: string) => key, i18n: { language: "fa" } };
}

export function weekdayNames(locale: string, weekStart: number, format: "short" | "long") {
  return Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locale, { weekday: format, timeZone: "UTC" })
      .format(new Date(Date.UTC(2026, 2, 22 + (weekStart + index) % 7)))
  );
}

export function Day({ date, active, away, emoji, customClassName, isCurrentDay, showGregorianDay, ...props }:
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    date: Dayjs; active: boolean; away?: boolean; emoji?: string | null;
    customClassName?: unknown; isCurrentDay?: boolean; showGregorianDay?: boolean;
  }) {
  return <button type="button" {...props}>{date.format("YYYY-MM-DD")}</button>;
}

export function Button({ StartIcon, color, variant, ...props }:
  React.ButtonHTMLAttributes<HTMLButtonElement> & { StartIcon?: string; color?: string; variant?: string }) {
  return <button {...props} />;
}
