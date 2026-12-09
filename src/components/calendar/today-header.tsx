import { View } from 'react-native';

import { Text } from '@/components/text';

type TodayHeaderProps = {
  today: Date;
  locale: string;
  onDateWidth?: (width: number) => void;
};

export const TODAY_HEADER_PADDING = 24;

export function TodayHeader({ today, locale, onDateWidth }: TodayHeaderProps) {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(today);
  const dayAndMonth = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(
    today,
  );

  return (
    <View className="gap-0.5 px-6 pb-4 pt-7">
      <Text className="text-[13px] font-medium text-text-muted">{weekday}</Text>
      <Text
        accessibilityRole="header"
        onLayout={(event) => onDateWidth?.(event.nativeEvent.layout.width)}
        className="self-start text-[26px] font-bold tracking-[-0.5px] text-text"
      >
        {dayAndMonth}
      </Text>
    </View>
  );
}
