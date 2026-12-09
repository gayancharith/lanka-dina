import { View } from 'react-native';

import { Text } from '@/components/text';

type TodayHeaderProps = {
  today: Date;
  locale: string;
};

export function TodayHeader({ today, locale }: TodayHeaderProps) {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(today);
  const dayAndMonth = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(
    today,
  );

  return (
    <View className="gap-0.5 px-6 pb-4 pt-7">
      <Text className="text-[13px] font-medium text-text-muted">{weekday}</Text>
      <Text accessibilityRole="header" className="text-[26px] font-bold tracking-[-0.5px] text-text">{dayAndMonth}</Text>
    </View>
  );
}
