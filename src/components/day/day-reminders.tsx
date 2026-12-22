import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/text';
import { getDayRemindersOn, type SavedDayReminder } from '@/reminders/reminders';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { useToday } from '@/hooks/use-today';
import { toIsoDate } from '@/utils/calendar';
import { formatClockTime } from '@/utils/clock-time';

export function DayReminders({ isoDate }: { isoDate: string }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const isPast = isoDate < toIsoDate(useToday());
  const [reminders, setReminders] = useState(() => getDayRemindersOn(isoDate));

  useFocusEffect(
    useCallback(() => {
      setReminders(getDayRemindersOn(isoDate));
    }, [isoDate]),
  );

  return (
    <>
      {reminders.length > 0 && (
        <View className="gap-2 px-5 pt-6">
          <Text className="px-1 text-label uppercase text-text-muted">{t('day.reminders')}</Text>
          {reminders.map((reminder) => (
            <DayReminderRow key={reminder.id} reminder={reminder} />
          ))}
        </View>
      )}

      <View className="flex-1" />

      {!isPast && (
        <View className="px-5 pt-6">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('day.addReminder')}
            onPress={() =>
              router.push({ pathname: '/reminder/[id]', params: { id: 'new', date: isoDate } })
            }
            className="h-[50px] flex-row items-center justify-center gap-2 rounded-button bg-inverse active:opacity-80"
          >
            <SymbolView
              name={{ ios: 'bell', android: 'notifications' }}
              size={18}
              tintColor={colors['on-inverse']}
            />
            <Text className="text-[15px] font-semibold text-on-inverse">
              {t('day.addReminder')}
            </Text>
          </Pressable>
        </View>
      )}
    </>
  );
}

function DayReminderRow({ reminder }: { reminder: SavedDayReminder }) {
  const { i18n } = useTranslation();
  const colors = useThemeColors();
  const time = formatClockTime(reminder.time, i18n.language);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[time, reminder.note].filter(Boolean).join(', ')}
      onPress={() =>
        router.push({ pathname: '/reminder/[id]', params: { id: String(reminder.id) } })
      }
      className="min-h-touch flex-row items-center gap-3 rounded-card border border-border px-3.5 py-3 active:bg-surface"
    >
      <SymbolView
        name={{ ios: 'bell.fill', android: 'notifications' }}
        size={16}
        tintColor={colors.holiday}
      />
      <Text className="text-[15px] font-semibold text-text">{time}</Text>
      {reminder.note && (
        <Text numberOfLines={1} className="flex-1 text-[15px] text-text-secondary">
          {reminder.note}
        </Text>
      )}
    </Pressable>
  );
}
