import { Link } from "expo-router";
import { Pressable, View } from "react-native";

import { HolidayDot } from "@/components/calendar/holiday-dot";
import { Text } from "@/components/text";
import {
  getDotTypeByDay,
  type Holiday,
  type HolidayType,
} from "@/data/holidays";
import {
  getMonthGridWeeks,
  getWeekdayLabels,
  isSameDay,
  toIsoDate,
  type WeekStart,
  type YearMonth,
} from "@/utils/calendar";

const DAY_ROW_HEIGHT = 48;
const DAY_ROW_GAP = 4;
const SUNDAY = 0;

export function getMonthGridHeight(
  yearMonth: YearMonth,
  weekStartsOn: WeekStart,
): number {
  const weekCount = getMonthGridWeeks(yearMonth, weekStartsOn).length;
  return weekCount * DAY_ROW_HEIGHT + (weekCount - 1) * DAY_ROW_GAP;
}

type WeekdayHeaderProps = {
  weekStartsOn: WeekStart;
  locale: string;
};

export function WeekdayHeader({ weekStartsOn, locale }: WeekdayHeaderProps) {
  return (
    <View className="flex-row">
      {getWeekdayLabels(weekStartsOn, locale).map((label, position) => (
        <Text
          key={position}
          className={`flex-1 py-2 text-center text-xs font-semibold ${
            (weekStartsOn + position) % 7 === SUNDAY
              ? "text-sunday"
              : "text-text-muted"
          }`}
        >
          {label}
        </Text>
      ))}
    </View>
  );
}

type MonthGridProps = {
  yearMonth: YearMonth;
  weekStartsOn: WeekStart;
  today: Date;
  holidays: Holiday[];
  locale: string;
};

export function MonthGrid({
  yearMonth,
  weekStartsOn,
  today,
  holidays,
  locale,
}: MonthGridProps) {
  const weeks = getMonthGridWeeks(yearMonth, weekStartsOn);
  const holidayTypeByDay = getDotTypeByDay(holidays);

  return (
    <View>
      <View style={{ rowGap: DAY_ROW_GAP }}>
        {weeks.map((week, weekPosition) => (
          <View key={weekPosition} className="flex-row">
            {week.map((day, dayPosition) => (
              <DayCell
                key={dayPosition}
                yearMonth={yearMonth}
                day={day}
                locale={locale}
                isToday={day !== null && isSameDay(today, yearMonth, day)}
                holidayType={
                  day === null ? undefined : holidayTypeByDay.get(day)
                }
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}


type DayCellProps = {
  yearMonth: YearMonth;
  day: number | null;
  locale: string;
  isToday: boolean;
  holidayType?: HolidayType;
};

function DayCell({
  yearMonth,
  day,
  locale,
  isToday,
  holidayType,
}: DayCellProps) {
  if (day === null)
    return <View className="flex-1" style={{ height: DAY_ROW_HEIGHT }} />;

  const date = new Date(yearMonth.year, yearMonth.monthIndex, day);
  const dateLabel = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
  const isPoya = holidayType === "poya";
  const isSunday = date.getDay() === SUNDAY;
  const dayTextStyle = isToday
    ? "font-bold text-on-inverse"
    : isPoya
      ? "font-bold text-on-poya-fill"
      : holidayType === "public"
        ? "font-bold text-holiday"
        : isSunday
          ? "font-medium text-sunday"
          : "font-medium text-text";
  const highlightStyle = isToday
    ? `bg-inverse ${isPoya ? "border-2 border-poya" : ""}`
    : isPoya
      ? "bg-poya-fill"
      : "";

  return (
    <Link
      href={{ pathname: "/day/[date]", params: { date: toIsoDate(date) } }}
      asChild
    >
      <Pressable
        accessibilityLabel={dateLabel}
        className="flex-1 items-center justify-center gap-[2px]"
        style={{ height: DAY_ROW_HEIGHT }}
      >
        {({ pressed }) => (
          <>
            <View
              className={`h-10 w-10 items-center justify-center rounded-[13px] ${highlightStyle || (pressed ? "bg-subtle" : "")}`}
            >
              <Text className={`text-[15px] ${dayTextStyle}`}>{day}</Text>
            </View>
            {holidayType === "public" ? (
              <HolidayDot type="public" size="small" />
            ) : (
              <View className="h-[5px] w-[5px]" />
            )}
          </>
        )}
      </Pressable>
    </Link>
  );
}
