import Constants from 'expo-constants';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, Switch, View } from 'react-native';

import { showPrivacyOptions, usePrivacyOptionsRequired } from '@/ads/ads';
import { DataScope } from '@/components/data-scope';
import { ScreenScrollView } from '@/components/screen-scroll-view';
import { DataSourceRow } from '@/components/settings/data-source-row';
import { SegmentedControl } from '@/components/segmented-control';
import { Text } from '@/components/text';
import { languageNames } from '@/constants/languages';
import { getDataSources } from '@/data/data-sources';
import { PRIVACY_POLICY_URL } from '@/data/remote-data';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { useSettings } from '@/settings/settings-context';
import type { Appearance, Language } from '@/settings/settings-storage';
import { getWeekdayName, type WeekStart } from '@/utils/calendar';

const languageOptions: { value: Language; label: string }[] = (['en', 'si', 'ta'] as const).map(
  (language) => ({ value: language, label: languageNames[language] }),
);

const weekStartValues: WeekStart[] = [0, 1];

const appearanceValues: Appearance[] = ['system', 'light', 'dark'];

export default function SettingsScreen() {
  return (
    <DataScope>
      <SettingsContent />
    </DataScope>
  );
}

function SettingsContent() {
  const { t, i18n } = useTranslation();
  const { language, weekStartsOn, appearance, seasonalEffects, updateSettings } = useSettings();
  const colors = useThemeColors();
  const holidaySources = getDataSources('holidays', i18n.language);
  const privacyOptionsRequired = usePrivacyOptionsRequired();

  const weekStartOptions = weekStartValues.map((weekday) => ({
    value: weekday,
    label: getWeekdayName(weekday, i18n.language),
  }));

  const appearanceOptions = appearanceValues.map((value) => ({
    value,
    label: t(`settings.appearanceOptions.${value}`),
  }));

  return (
    <ScreenScrollView>
      <Text className="px-5 pb-3 pt-7 text-[30px] font-bold tracking-[-0.6px] text-text">
        {t('tabs.settings')}
      </Text>

      <SettingsSection title={t('settings.language')}>
        <SegmentedControl
          accessibilityLabel={t('settings.language')}
          options={languageOptions}
          selectedValue={language}
          onSelect={(selectedLanguage) => updateSettings({ language: selectedLanguage })}
        />
      </SettingsSection>

      <SettingsSection title={t('settings.weekStartsOn')}>
        <SegmentedControl
          accessibilityLabel={t('settings.weekStartsOn')}
          options={weekStartOptions}
          selectedValue={weekStartsOn}
          onSelect={(selectedWeekStart) => updateSettings({ weekStartsOn: selectedWeekStart })}
        />
      </SettingsSection>

      <SettingsSection title={t('settings.appearance')}>
        <SegmentedControl
          accessibilityLabel={t('settings.appearance')}
          options={appearanceOptions}
          selectedValue={appearance}
          onSelect={(selectedAppearance) => updateSettings({ appearance: selectedAppearance })}
        />
        <View className="min-h-[52px] flex-row items-center justify-between border-b border-border">
          <Text className="text-[15px] text-text">{t('settings.seasonalEffects')}</Text>
          <Switch
            accessibilityLabel={t('settings.seasonalEffects')}
            value={seasonalEffects}
            onValueChange={(enabled) => updateSettings({ seasonalEffects: enabled })}
            trackColor={{ true: colors.holiday, false: colors.border }}
          />
        </View>
      </SettingsSection>

      <SettingsSection title={t('settings.app')}>
        <View>
          <SettingsRow
            label={t('settings.notifications')}
            onPress={() => router.navigate('/reminders')}
          />
          <SettingsRow label={t('settings.removeAds')} value={t('settings.comingSoon')} />
          <SettingsRow
            label={t('settings.privacyPolicy')}
            accessibilityRole="link"
            onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}
          />
          {privacyOptionsRequired && (
            <SettingsRow
              label={t('settings.privacyChoices')}
              onPress={() => showPrivacyOptions().catch(() => {})}
            />
          )}
        </View>
      </SettingsSection>

      {holidaySources.length > 0 && (
        <SettingsSection title={t('settings.holidayData')}>
          <View>
            {holidaySources.map((source) => (
              <DataSourceRow key={source.year} source={source} />
            ))}
          </View>
        </SettingsSection>
      )}

      <View className="flex-1" />
      <Text className="pt-6 text-center text-xs text-text-muted">
        {t('settings.version', { version: Constants.expoConfig?.version })}
      </Text>
    </ScreenScrollView>
  );
}

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-2.5 px-5 pt-5">
      <Text className="mt-2 text-label uppercase text-text-muted">{title}</Text>
      {children}
    </View>
  );
}

type SettingsRowProps = {
  label: string;
  value?: string;
  accessibilityRole?: 'button' | 'link';
  onPress?: () => void;
};

function SettingsRow({ label, value, accessibilityRole = 'button', onPress }: SettingsRowProps) {
  const colors = useThemeColors();

  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? accessibilityRole : undefined}
      accessibilityLabel={onPress ? label : undefined}
      onPress={onPress}
      className="min-h-[52px] flex-row items-center justify-between border-b border-border active:bg-surface"
    >
      <Text className="text-[15px] text-text">{label}</Text>
      {value && <Text className="text-[13px] text-text-muted">{value}</Text>}
      {onPress && (
        <SymbolView
          name={{ ios: 'chevron.right', android: 'chevron_right' }}
          size={18}
          tintColor={colors['text-muted']}
        />
      )}
    </Pressable>
  );
}
