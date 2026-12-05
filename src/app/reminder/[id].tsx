import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, TextInput, View } from 'react-native';

import { PickerField } from '@/components/reminders/picker-field';
import { ScreenScrollView } from '@/components/screen-scroll-view';
import { Text } from '@/components/text';
import {
  addDayReminder,
  DEFAULT_REMINDER_TIME,
  deleteDayReminder,
  getDayReminder,
  MAX_REMINDER_NOTE_LENGTH,
  updateDayReminder,
  type SavedDayReminder,
} from '@/data/day-reminders';
import { getHolidaysByDate } from '@/data/holidays';
import { getLanguageFont } from '@/fonts';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { syncNotifications } from '@/notifications/sync-notifications';
import { isValidIsoDate, parseIsoDate, toIsoDate } from '@/utils/calendar';

const NEW_REMINDER = 'new';

type EditorStart = { reminder: SavedDayReminder | null; isoDate: string };

function close() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/reminders');
  }
}

function toClockTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function atClockTime(day: Date, clockTime: string): Date {
  const [hours, minutes] = clockTime.split(':').map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes);
}

function findEditorStart(id: unknown, date: unknown): EditorStart | null {
  if (id === NEW_REMINDER) {
    if (date === undefined) return { reminder: null, isoDate: toIsoDate(new Date()) };
    return isValidIsoDate(date) ? { reminder: null, isoDate: date } : null;
  }
  const reminder = typeof id === 'string' ? getDayReminder(Number(id)) : null;
  return reminder && { reminder, isoDate: reminder.date };
}

export default function ReminderEditorScreen() {
  const { id, date } = useLocalSearchParams();
  const { t } = useTranslation();
  const start = findEditorStart(id, date);

  if (!start) {
    return (
      <ScreenScrollView>
        <Text className="px-6 pt-7 text-[15px] text-text-secondary">
          {t('reminderEditor.notFound')}
        </Text>
      </ScreenScrollView>
    );
  }

  return <ReminderEditor {...start} />;
}

function ReminderEditor({ reminder, isoDate }: EditorStart) {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const [note, setNote] = useState(reminder?.note ?? '');
  const [when, setWhen] = useState(() =>
    atClockTime(parseIsoDate(isoDate), reminder?.time ?? DEFAULT_REMINDER_TIME),
  );

  function save() {
    const date = toIsoDate(when);
    const [holiday] = getHolidaysByDate(date, i18n.language);
    const changes = { date, time: toClockTime(when), note, holidayId: holiday?.id ?? null };
    if (reminder) {
      updateDayReminder(reminder.id, changes);
    } else {
      addDayReminder(changes);
    }
    syncNotifications({ askPermission: true });
    close();
  }

  function remove() {
    if (reminder) deleteDayReminder(reminder.id);
    syncNotifications();
    close();
  }

  return (
    <ScreenScrollView>
      <View className="flex-row items-center justify-between px-5 pb-3 pt-7">
        <Pressable
          accessibilityRole="button"
          onPress={close}
          className="min-h-touch justify-center"
        >
          <Text className="text-[15px] text-text-secondary">{t('reminderEditor.cancel')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={save} className="min-h-touch justify-center">
          <Text className="text-[15px] font-semibold text-holiday">{t('reminderEditor.save')}</Text>
        </Pressable>
      </View>
      <Text className="px-5 pb-3 text-[26px] font-bold tracking-[-0.3px] text-text">
        {reminder ? t('reminderEditor.title') : t('reminderEditor.newTitle')}
      </Text>

      <TextInput
        accessibilityLabel={t('reminderEditor.note')}
        value={note}
        onChangeText={setNote}
        maxLength={MAX_REMINDER_NOTE_LENGTH}
        placeholder={t('reminderEditor.notePlaceholder')}
        placeholderTextColor={colors['text-muted']}
        returnKeyType="done"
        className={`mx-5 mb-4 min-h-[52px] rounded-card border border-border px-4 text-[15px] text-text ${getLanguageFont(i18n.language).className}`}
      />

      <View className="mx-5 rounded-card border border-border px-4">
        <PickerRow label={t('reminderEditor.date')}>
          <PickerField
            mode="date"
            label={t('reminderEditor.date')}
            value={when}
            minimumDate={reminder ? undefined : new Date()}
            onChange={(date) => setWhen(atClockTime(date, toClockTime(when)))}
          />
        </PickerRow>
        <View className="h-px bg-border" />
        <PickerRow label={t('reminderEditor.time')}>
          <PickerField
            mode="time"
            label={t('reminderEditor.time')}
            value={when}
            onChange={(time) => setWhen(atClockTime(when, toClockTime(time)))}
          />
        </PickerRow>
      </View>

      {reminder && (
        <Pressable
          accessibilityRole="button"
          onPress={remove}
          className="mx-5 mt-6 h-[50px] items-center justify-center rounded-button border border-border active:bg-subtle"
        >
          <Text className="text-[15px] font-semibold text-text">{t('reminderEditor.delete')}</Text>
        </Pressable>
      )}
    </ScreenScrollView>
  );
}

function PickerRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="min-h-[52px] flex-row items-center justify-between">
      <Text className="text-[15px] text-text">{label}</Text>
      {children}
    </View>
  );
}
