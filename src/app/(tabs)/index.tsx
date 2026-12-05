import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { SlideInLeft, SlideInRight } from 'react-native-reanimated';

import { HolidayLegend } from '@/components/calendar/holiday-legend';
import { MonthGrid } from '@/components/calendar/month-grid';
import { MonthHeader } from '@/components/calendar/month-header';
import { MonthHolidayList } from '@/components/calendar/month-holiday-list';
import { MonthSwipeArea } from '@/components/calendar/month-swipe-area';
import { AdBanner } from '@/components/ads/ad-banner';
import { DataScope } from '@/components/data-scope';
import { ScreenScrollView } from '@/components/screen-scroll-view';
import { getHolidaysInMonth } from '@/data/holidays';
import { useToday } from '@/hooks/use-today';
import { useSettings } from '@/settings/settings-context';
import { getMonthName, shiftMonth, type YearMonth } from '@/utils/calendar';

const MONTH_SLIDE_DURATION = 220;

type MonthStep = -1 | 1;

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
  const [visibleMonth, setVisibleMonth] = useState<YearMonth>({
    year: today.getFullYear(),
    monthIndex: today.getMonth(),
  });
  const [lastStep, setLastStep] = useState<MonthStep | null>(null);
  const holidaysInMonth = getHolidaysInMonth(visibleMonth, locale);

  const showMonth = (step: MonthStep) => {
    setLastStep(step);
    setVisibleMonth((month) => shiftMonth(month, step));
  };
  const showPreviousMonth = () => showMonth(-1);
  const showNextMonth = () => showMonth(1);

  const monthEntering =
    lastStep === null
      ? undefined
      : (lastStep === 1 ? SlideInRight : SlideInLeft).duration(MONTH_SLIDE_DURATION);

  return (
    <ScreenScrollView footer={<AdBanner />}>
      <MonthSwipeArea onPreviousMonth={showPreviousMonth} onNextMonth={showNextMonth}>
        <View className="overflow-hidden">
          <MonthHeader
            year={visibleMonth.year}
            monthName={getMonthName(visibleMonth, locale)}
            onPreviousMonth={showPreviousMonth}
            onNextMonth={showNextMonth}
          />
          <Animated.View
            key={`${visibleMonth.year}-${visibleMonth.monthIndex}`}
            entering={monthEntering}
          >
            <MonthGrid
              yearMonth={visibleMonth}
              weekStartsOn={weekStartsOn}
              today={today}
              holidays={holidaysInMonth}
              locale={locale}
            />
          </Animated.View>
        </View>
      </MonthSwipeArea>
      <HolidayLegend />
      <MonthHolidayList holidays={holidaysInMonth} />
    </ScreenScrollView>
  );
}
