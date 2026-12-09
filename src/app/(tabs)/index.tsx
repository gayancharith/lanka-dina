import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { HolidayLegend } from '@/components/calendar/holiday-legend';
import { getMonthGridHeight, MonthGrid, WeekdayHeader } from '@/components/calendar/month-grid';
import { MonthHeader } from '@/components/calendar/month-header';
import { MonthHolidayList } from '@/components/calendar/month-holiday-list';
import { MonthPager } from '@/components/calendar/month-pager';
import { TodayHeader } from '@/components/calendar/today-header';
import { AdBanner } from '@/components/ads/ad-banner';
import { DataScope } from '@/components/data-scope';
import { SeasonalEffects } from '@/components/seasonal/seasonal-effects';
import { ScreenScrollView } from '@/components/screen-scroll-view';
import { getHolidaysInMonth } from '@/data/holidays';
import { useToday } from '@/hooks/use-today';
import { useDevClockOffset } from '@/read-aloud/use-dev-clock-offset';
import { useSettings } from '@/settings/settings-context';
import { getMonthName, monthsBetween, shiftMonth, type YearMonth } from '@/utils/calendar';

export default function CalendarScreen() {
  return (
    <DataScope>
      <CalendarContent />
    </DataScope>
  );
}

function CalendarContent() {
  const { i18n } = useTranslation();
  const locale = i18n.language;
  const { weekStartsOn } = useSettings();
  const today = useToday();
  const { now } = useLocalSearchParams();
  const themeDate = new Date(today.getTime() + useDevClockOffset(now));
  const [headerHeight, setHeaderHeight] = useState(0);
  const thisMonth = { year: today.getFullYear(), monthIndex: today.getMonth() };
  const [visibleMonth, setVisibleMonth] = useState<YearMonth>(thisMonth);
  const isThisMonth = monthsBetween(thisMonth, visibleMonth) === 0;

  const showMonth = (step: number) => setVisibleMonth((month) => shiftMonth(month, step));

  return (
    <ScreenScrollView footer={<AdBanner />}>
      <View onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}>
        <SeasonalEffects date={themeDate} height={headerHeight} />
        <View className="z-10">
          <TodayHeader today={today} locale={locale} />
        </View>
      </View>
      <View className="mx-4 gap-1 overflow-hidden rounded-[26px] border border-border bg-surface px-2.5 pb-3 pt-1.5">
        <MonthHeader
          year={visibleMonth.year}
          monthName={getMonthName(visibleMonth, locale)}
          onPreviousMonth={() => showMonth(-1)}
          onNextMonth={() => showMonth(1)}
          onToday={isThisMonth ? undefined : () => setVisibleMonth(thisMonth)}
        />
        <WeekdayHeader weekStartsOn={weekStartsOn} locale={locale} />
        <MonthPager
          month={visibleMonth}
          height={getMonthGridHeight(visibleMonth, weekStartsOn)}
          onMonthChange={setVisibleMonth}
          renderMonth={(month) => (
            <MonthGrid
              yearMonth={month}
              weekStartsOn={weekStartsOn}
              today={today}
              holidays={getHolidaysInMonth(month, locale)}
              locale={locale}
            />
          )}
        />
        <HolidayLegend />
      </View>
      <MonthHolidayList holidays={getHolidaysInMonth(visibleMonth, locale)} />
    </ScreenScrollView>
  );
}
