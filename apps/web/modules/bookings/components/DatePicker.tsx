import { useEffect, useState } from "react";
import { shallow } from "zustand/shallow";

import type { Dayjs } from "@calcom/dayjs";
import dayjs from "@calcom/dayjs";
import { useBookerStoreContext } from "@calcom/features/bookings/Booker/BookerStoreProvider";
import { useBookerTime } from "@calcom/features/bookings/Booker/hooks/useBookerTime";
import { getQueryParam, removeQueryParam, updateQueryParam } from "@calcom/features/bookings/Booker/utils/query-param";
import type { DatePickerClassNames } from "@calcom/features/bookings/Booker/types";
import { DatePicker as DatePickerComponent } from "@calcom/features/calendars/components/DatePicker";
import { useNonEmptyScheduleDays } from "@calcom/web/modules/schedules/hooks/useNonEmptyScheduleDays";
import { weekdayToWeekIndex } from "@calcom/lib/dayjs";
import { useLocale } from "@calcom/lib/hooks/useLocale";
import { isCivilDate, isPersianLocale, resolvePersianBookingMonth } from "@calcom/lib/persianCalendar";
import { PersianBookingCalendar } from "./PersianBookingCalendar";
import type { User } from "@calcom/prisma/client";
import type { PeriodData } from "@calcom/types/Event";
import { useSlotsViewOnSmallScreen } from "@calcom/embed-core/embed-iframe";

import type { Slots } from "@calcom/features/bookings/types";

const useMoveToNextMonthOnNoAvailability = ({
  browsingDate,
  nonEmptyScheduleDays,
  onMonthChange,
  isLoading,
}: {
  browsingDate: Dayjs;
  nonEmptyScheduleDays: string[];
  isLoading: boolean;
  onMonthChange: (date: Dayjs) => void;
}) => {
  if (isLoading) {
    return {
      moveToNextMonthOnNoAvailability: () => {
        /* return noop until ready */
      },
    };
  }

  const nonEmptyScheduleDaysInBrowsingMonth = nonEmptyScheduleDays.filter((date) =>
    dayjs(date).isSame(browsingDate, "month")
  );

  const moveToNextMonthOnNoAvailability = () => {
    const currentMonth = dayjs().startOf("month").format("YYYY-MM");
    const browsingMonth = browsingDate.format("YYYY-MM");
    // Not meeting the criteria to move to next month
    // Has to be currentMonth and it must have all days unbookable
    if (currentMonth != browsingMonth || nonEmptyScheduleDaysInBrowsingMonth.length) {
      return;
    }
    onMonthChange(browsingDate.add(1, "month"));
  };
  return {
    moveToNextMonthOnNoAvailability,
  };
};

export const DatePicker = ({
  event,
  slots = {},
  isLoading,
  isScheduleError,
  isPlaceholderData,
  classNames,
  scrollToTimeSlots,
  showNoAvailabilityDialog,
  onDateChange,
}: {
  event: {
    data?: {
      subsetOfUsers: Pick<User, "weekStart">[];
      periodType?: PeriodData["periodType"];
      periodStartDate?: PeriodData["periodStartDate"];
      periodEndDate?: PeriodData["periodEndDate"];
      periodDays?: PeriodData["periodDays"];
      periodCountCalendarDays?: PeriodData["periodCountCalendarDays"];
    } | null;
  };
  slots?: Slots;
  isLoading?: boolean;
  isScheduleError?: boolean;
  isPlaceholderData?: boolean;
  classNames?: DatePickerClassNames;
  scrollToTimeSlots?: () => void;
  showNoAvailabilityDialog?: boolean;
  onDateChange?: () => void;
}) => {
  const { i18n, t } = useLocale();
  const canUpdateUrl = useBookerStoreContext((state) => !state.isPlatform || !!state.allowUpdatingUrlParams);
  const [month, selectedDate, layout, persianCalendarMonth] = useBookerStoreContext(
    (state) => [state.month, state.selectedDate, state.layout, state.persianCalendarMonth],
    shallow
  );

  const [setSelectedDate, setMonth, setDayCount, setPersianCalendarMonth] = useBookerStoreContext(
    (state) => [state.setSelectedDate, state.setMonth, state.setDayCount, state.setPersianCalendarMonth],
    shallow
  );

  const slotsViewOnSmallScreen = useSlotsViewOnSmallScreen();
  const { timezone } = useBookerTime();
  const today = (timezone ? dayjs().tz(timezone) : dayjs()).format("YYYY-MM-DD");
  // Read the browser-only calendar preference after mount to keep SSR and hydration identical.
  const [persianCalendarPreference, setPersianCalendarPreference] = useState<boolean | null>(null);
  useEffect(() => {
    setPersianCalendarPreference(getQueryParam("cal.calendar") === "persian");
  }, []);
  const canChooseCalendar = isPersianLocale(i18n.language) && ["month_view", "mobile"].includes(layout);
  const persianMode = canChooseCalendar && persianCalendarPreference === true;
  const toggleCalendar = (usePersian: boolean) => {
    if (usePersian === persianCalendarPreference) return;
    if (canUpdateUrl) {
      updateQueryParam("cal.calendar", usePersian ? "persian" : "gregorian");
      removeQueryParam("cal.persianMonth");
    }
    if (usePersian) {
      const anchor = isCivilDate(selectedDate) ? selectedDate : resolvePersianBookingMonth({ month, today });
      setPersianCalendarMonth(anchor);
    } else {
      setPersianCalendarMonth(null, true);
    }
    setPersianCalendarPreference(usePersian);
  };
  const calendarChoice = canChooseCalendar && (
    <div role="group" aria-label="نوع تقویم" dir="rtl" className="mb-3 flex flex-wrap items-center gap-1 text-xs">
      <button type="button" aria-pressed={persianMode} onClick={() => toggleCalendar(true)} className={`rounded-md border px-3 py-1.5 ${persianMode ? "border-default bg-emphasis text-emphasis" : "border-transparent text-subtle"}`}>
        شمسی
      </button>
      <button type="button" aria-pressed={!persianMode} onClick={() => toggleCalendar(false)} className={`rounded-md border px-3 py-1.5 ${!persianMode ? "border-default bg-emphasis text-emphasis" : "border-transparent text-subtle"}`}>
        میلادی / دوگانه
      </button>
    </div>
  );

  useEffect(() => {
    if (persianCalendarPreference === null) return;
    if (!persianMode) {
      if (persianCalendarMonth) setPersianCalendarMonth(null);
      return;
    }
    if (!persianCalendarMonth) {
      setPersianCalendarMonth(resolvePersianBookingMonth({
        month, selectedDate, today, explicitAnchor: getQueryParam("cal.persianMonth"),
      }));
    }
  }, [persianCalendarPreference, persianMode, persianCalendarMonth, month, selectedDate, today, setPersianCalendarMonth]);

  const onMonthChange = (date: Dayjs) => {
    setMonth(date.format("YYYY-MM"));
    if (!slotsViewOnSmallScreen) {
      setSelectedDate({ date: date.format("YYYY-MM-DD") });
    }
    setDayCount(null); // Whenever the month is changed, we nullify getting X days
  };

  const nonEmptyScheduleDays = useNonEmptyScheduleDays(slots);
  const browsingDate = month ? dayjs(month) : dayjs().startOf("month");

  const { moveToNextMonthOnNoAvailability } = useMoveToNextMonthOnNoAvailability({
    browsingDate,
    nonEmptyScheduleDays,
    onMonthChange,
    isLoading: isLoading ?? true,
  });
  if ((!canChooseCalendar || persianCalendarPreference !== null) && !persianMode) moveToNextMonthOnNoAvailability();

  // Determine if this is a compact sidebar view based on layout
  const isCompact = layout !== "month_view" && layout !== "mobile";

  const periodData: PeriodData = {
    ...{
      periodType: "UNLIMITED",
      periodStartDate: null,
      periodEndDate: null,
      periodDays: null,
      periodCountCalendarDays: false,
    },
    ...(event?.data && {
      periodType: event.data.periodType,
      periodStartDate: event.data.periodStartDate,
      periodEndDate: event.data.periodEndDate,
      periodDays: event.data.periodDays,
      periodCountCalendarDays: event.data.periodCountCalendarDays,
    }),
  };
  if (canChooseCalendar && persianCalendarPreference === null) {
    return <p role="status" className="text-subtle text-sm">{t("loading")}</p>;
  }
  if (persianMode) {
    const anchor = persianCalendarMonth ?? resolvePersianBookingMonth({
      month, selectedDate, today, explicitAnchor: getQueryParam("cal.persianMonth"),
    });
    return (
      <>
      {calendarChoice}
      <PersianBookingCalendar
        anchor={anchor}
        today={today}
        selectedDate={selectedDate}
        slots={persianCalendarMonth && !isPlaceholderData && !isScheduleError ? slots : undefined}
        isLoading={!persianCalendarMonth || isLoading || isPlaceholderData}
        isError={isScheduleError}
        classNames={classNames}
        onNavigate={(date) => setPersianCalendarMonth(date, true)}
        onSelect={(date) => {
          setSelectedDate({ date, preventMonthSwitching: true });
          if (date !== selectedDate) onDateChange?.();
          scrollToTimeSlots?.();
        }}
      />
      </>
    );
  }
  return (
    <>
    {calendarChoice}
    <DatePickerComponent
      customClassNames={{
        datePickerTitle: classNames?.datePickerTitle,
        datePickerDays: classNames?.datePickerDays,
        datePickersDates: classNames?.datePickerDate,
        datePickerDatesActive: classNames?.datePickerDatesActive,
        datePickerToggle: classNames?.datePickerToggle,
      }}
      className={classNames?.datePickerContainer}
      isLoading={isLoading}
      onChange={(date: Dayjs | null, omitUpdatingParams?: boolean) => {
        const newDate = date === null ? null : date.format("YYYY-MM-DD");
        const previousDate = selectedDate;
        const dateChanged = newDate !== previousDate;

        setSelectedDate({
          date: date === null ? null : date.format("YYYY-MM-DD"),
          omitUpdatingParams,
          preventMonthSwitching: !isCompact, // Prevent month switching when in monthly view
        });

        if (dateChanged) {
          onDateChange?.();
        }
      }}
      onMonthChange={onMonthChange}
      includedDates={nonEmptyScheduleDays}
      locale={i18n.language}
      browsingDate={month ? dayjs(month) : undefined}
      selected={dayjs(selectedDate)}
      weekStart={weekdayToWeekIndex(event?.data?.subsetOfUsers?.[0]?.weekStart)}
      slots={slots}
      scrollToTimeSlots={scrollToTimeSlots}
      periodData={periodData}
      isCompact={isCompact}
      showNoAvailabilityDialog={showNoAvailabilityDialog}
    />
    </>
  );
};
