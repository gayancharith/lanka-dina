import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/text';
import type { Holiday } from '@/data/holidays';
import { parseIsoDate } from '@/utils/calendar';

type HolidayCardProps = {
  holiday: Holiday;
  trailing: ReactNode;
};

export function HolidayCard({ holiday, trailing }: HolidayCardProps) {
  const { t, i18n } = useTranslation();
  const holidayDate = parseIsoDate(holiday.date);
  const isPoya = holiday.type === 'poya';
  const weekdayName = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'short',
  }).format(holidayDate);
  const holidayKinds = [
    holiday.isPublic && t('holidayKinds.public'),
    holiday.isBank && t('holidayKinds.bank'),
    holiday.isMercantile && t('holidayKinds.mercantile'),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Link href={{ pathname: '/day/[date]', params: { date: holiday.date } }} asChild>
      <Pressable className="flex-row items-center gap-3.5 rounded-card border border-border px-3 py-2.5 active:bg-surface">
        <View
          className={`h-[46px] w-[46px] items-center justify-center rounded-[13px] ${isPoya ? 'bg-poya-tint' : 'bg-holiday-tint'}`}
        >
          <Text
            className={`text-lg font-bold leading-[20px] ${isPoya ? 'text-poya' : 'text-holiday'}`}
          >
            {holidayDate.getDate()}
          </Text>
          <Text
            className={`text-[10px] font-semibold uppercase ${isPoya ? 'text-poya' : 'text-holiday'}`}
          >
            {weekdayName}
          </Text>
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="text-[15px] font-semibold text-text">{holiday.name}</Text>
          <Text className="text-[13px] text-text-secondary">{holidayKinds}</Text>
        </View>
        {trailing}
      </Pressable>
    </Link>
  );
}
