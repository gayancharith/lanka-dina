import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { HolidayDot } from '@/components/calendar/holiday-dot';
import { Text } from '@/components/text';

export function HolidayLegend() {
  const { t } = useTranslation();

  return (
    <View className="flex-row flex-wrap gap-x-[18px] gap-y-1.5 px-3 pt-2">
      <View className="flex-row items-center gap-1.5">
        <View className="h-3 w-3 rounded-[4px] border border-poya bg-poya-fill" />
        <Text className="text-xs text-text-secondary">{t('calendar.poyaDay')}</Text>
      </View>
      <View className="flex-row items-center gap-1.5">
        <HolidayDot type="public" size="small" />
        <Text className="text-xs text-text-secondary">{t('calendar.publicHoliday')}</Text>
      </View>
      <View className="flex-row items-center gap-1.5">
        <View className="h-3 w-3 rounded-[4px] bg-inverse" />
        <Text className="text-xs text-text-secondary">{t('calendar.today')}</Text>
      </View>
    </View>
  );
}
