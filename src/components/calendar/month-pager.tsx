import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlatList,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { layout } from '@/constants/layout';
import { monthsBetween, shiftMonth, type YearMonth } from '@/utils/calendar';

function pageWidthForWindow(windowWidth: number) {
  return Math.min(windowWidth, layout.columnMaxWidth);
}

export const MONTHS_EACH_WAY = 120;

type MonthPagerProps = {
  month: YearMonth;
  height: number;
  onMonthChange: (month: YearMonth) => void;
  renderMonth: (month: YearMonth) => ReactNode;
};

export function MonthPager({ month, height, onMonthChange, renderMonth }: MonthPagerProps) {
  const { t } = useTranslation();
  const [firstMonth] = useState(() => shiftMonth(month, -MONTHS_EACH_WAY));
  const [months] = useState(() =>
    Array.from({ length: MONTHS_EACH_WAY * 2 + 1 }, (_, index) => shiftMonth(firstMonth, index)),
  );
  const [width, setWidth] = useState(pageWidthForWindow(useWindowDimensions().width));
  const list = useRef<FlatList<YearMonth>>(null);
  const shownIndex = useRef(monthsBetween(firstMonth, month));
  const monthIndex = monthsBetween(firstMonth, month);

  useEffect(() => {
    if (monthIndex === shownIndex.current) return;
    const isNeighbor = Math.abs(monthIndex - shownIndex.current) === 1;
    shownIndex.current = monthIndex;
    list.current?.scrollToIndex({ index: monthIndex, animated: isNeighbor });
  }, [monthIndex]);

  useEffect(() => {
    list.current?.scrollToIndex({ index: shownIndex.current, animated: false });
  }, [width]);

  function settle(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    if (index === shownIndex.current || !months[index]) return;
    shownIndex.current = index;
    onMonthChange(months[index]);
  }

  return (
    <FlatList
      ref={list}
      accessibilityLabel={t('calendar.months')}
      data={months}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      initialScrollIndex={monthIndex}
      getItemLayout={(_, index) => ({
        length: width,
        offset: width * index,
        index,
      })}
      windowSize={3}
      initialNumToRender={1}
      maxToRenderPerBatch={2}
      extraData={renderMonth}
      keyExtractor={({ year, monthIndex: index }) => `${year}-${index}`}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      onMomentumScrollEnd={settle}
      style={{ height, flexGrow: 0 }}
      renderItem={({ item }) => <View style={{ width }}>{renderMonth(item)}</View>}
    />
  );
}
