import { useTranslation } from 'react-i18next';
import { Image, Pressable, View } from 'react-native';

import { ScreenScrollView } from '@/components/screen-scroll-view';
import { Text } from '@/components/text';
import { languageNames } from '@/constants/languages';
import { useSettings } from '@/settings/settings-context';
import type { Language } from '@/settings/settings-storage';

const pickerLanguages: Language[] = ['si', 'ta', 'en'];

export default function LanguagePickerScreen() {
  const { i18n } = useTranslation();
  const { updateSettings } = useSettings();

  return (
    <ScreenScrollView>
      <View className="flex-1 justify-center px-5 py-8">
        <View className="items-center">
          <Image
            source={require('../../assets/images/icon.png')}
            accessibilityIgnoresInvertColors
            className="h-20 w-20 rounded-card"
          />
          <Text className="mt-3 text-[22px] font-bold text-text">
            {i18n.t('languagePicker.appName')}
          </Text>
        </View>
        <View className="mt-8 items-center gap-1">
          {pickerLanguages.map((language) => (
            <Text
              key={language}
              language={language}
              className="text-center text-[17px] font-semibold text-text"
            >
              {i18n.t('languagePicker.title', { lng: language })}
            </Text>
          ))}
        </View>
        <View className="mt-8 gap-3">
          {pickerLanguages.map((language) => (
            <Pressable
              key={language}
              accessibilityRole="button"
              onPress={() => updateSettings({ language, languageChosen: true })}
              className="min-h-[56px] items-center justify-center rounded-card border border-border bg-surface active:bg-elevated"
            >
              <Text language={language} className="text-[18px] font-semibold text-text">
                {languageNames[language]}
              </Text>
            </Pressable>
          ))}
        </View>
        <View className="mt-8 items-center gap-1">
          {pickerLanguages.map((language) => (
            <Text
              key={language}
              language={language}
              className="text-center text-[13px] text-text-muted"
            >
              {i18n.t('languagePicker.changeLater', { lng: language })}
            </Text>
          ))}
        </View>
      </View>
    </ScreenScrollView>
  );
}
