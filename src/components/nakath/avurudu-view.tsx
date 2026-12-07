import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { NakathRow } from '@/components/nakath/nakath-row';
import { useNakathFormat } from '@/components/nakath/use-nakath-format';
import { Text } from '@/components/text';
import {
  getCountdownNakath,
  getLatestAvurudu,
  getNakathReminderIds,
  setNakathReminder,
  type AvuruduNakath,
  type Nakath,
} from '@/data/nakath';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { useToday } from '@/hooks/use-today';
import { useReadAloud } from '@/read-aloud/use-read-aloud';
import { getDaysUntil } from '@/utils/nakath-time';

export function AvuruduView({ clockOffsetMs }: { clockOffsetMs: number }) {
  const { t, i18n } = useTranslation();
  const avurudu = getLatestAvurudu(i18n.language);
  const [reminderIds, setReminderIds] = useState(getNakathReminderIds);
  const readAloud = useReadAloud(avurudu?.items ?? [], clockOffsetMs);

  if (!avurudu) {
    return <Text className="text-[15px] text-text-secondary">{t('nakath.noAvurudu')}</Text>;
  }

  function toggleReminder(nakath: Nakath) {
    setNakathReminder(nakath, !reminderIds.has(nakath.id));
    setReminderIds(getNakathReminderIds());
  }

  return (
    <>
      <CountdownCard avurudu={avurudu} readAloud={readAloud} />
      {avurudu.items.map((nakath) => (
        <NakathRow
          key={nakath.id}
          nakath={nakath}
          hasReminder={reminderIds.has(nakath.id)}
          onToggleReminder={() => toggleReminder(nakath)}
        />
      ))}
      {avurudu.source && <Text className="text-xs text-text-muted">{avurudu.source.name}</Text>}
    </>
  );
}

function CountdownCard({
  avurudu,
  readAloud,
}: {
  avurudu: AvuruduNakath;
  readAloud: ReturnType<typeof useReadAloud>;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const today = useToday();
  const { formatDate, formatTime } = useNakathFormat();
  const countdown = getCountdownNakath(avurudu, today);
  const daysUntil = countdown ? Math.max(0, getDaysUntil(today, countdown.startsAt)) : null;
  const title = t('nakath.newYearTitle', { year: avurudu.year });
  const { nextNakath } = readAloud;

  return (
    <View className="gap-1.5 rounded-card border border-poya-border bg-poya-tint p-[18px]">
      <Text className="text-[13px] font-semibold text-poya">{title}</Text>
      {countdown && daysUntil !== null && (
        <>
          <Text className="text-[15px] text-text-secondary">
            {t('nakath.countdownTo', { name: countdown.name })}
          </Text>
          <Text className="text-[34px] font-bold tracking-[-0.7px] text-text">
            {daysUntil === 0 ? t('nakath.dawnToday') : t('nakath.days', { count: daysUntil })}
          </Text>
        </>
      )}
      <View className="flex-row flex-wrap gap-2 pt-1.5">
        {countdown && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('nakath.share')}
            onPress={() => router.navigate('/nakath-share')}
            className="h-11 flex-row items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 active:bg-subtle"
          >
            <SymbolView
              name={{ ios: 'square.and.arrow.up', android: 'share' }}
              size={16}
              tintColor={colors.text}
            />
            <Text className="text-sm font-semibold text-text">{t('nakath.share')}</Text>
          </Pressable>
        )}
        {readAloud.available && (
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel={t('readAloud.toggle')}
            accessibilityState={{ checked: readAloud.enabled }}
            onPress={readAloud.toggle}
            className={
              readAloud.enabled
                ? 'h-11 flex-row items-center gap-1.5 rounded-xl border border-poya bg-poya px-3.5'
                : 'h-11 flex-row items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 active:bg-subtle'
            }
          >
            <SymbolView
              name={{ ios: 'speaker.wave.2', android: 'volume_up' }}
              size={16}
              tintColor={readAloud.enabled ? colors['on-poya'] : colors.text}
            />
            <Text
              className={
                readAloud.enabled
                  ? 'text-sm font-semibold text-on-poya'
                  : 'text-sm font-semibold text-text'
              }
            >
              {readAloud.enabled ? t('readAloud.reading') : t('readAloud.toggle')}
            </Text>
          </Pressable>
        )}
      </View>
      {readAloud.enabled && nextNakath && (
        <Text className="text-[13px] text-text-secondary">
          {t('readAloud.status', { date: formatDate(nextNakath), time: formatTime(nextNakath) })}
        </Text>
      )}
    </View>
  );
}
