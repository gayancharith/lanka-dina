import { useTranslation } from 'react-i18next';
import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

import { getLanguageFont } from '@/fonts';
import type { Language } from '@/settings/settings-storage';

type TextProps = NativeTextProps & { language?: Language };

export function Text({ className, language, ...props }: TextProps) {
  const { i18n } = useTranslation();
  const fontClassName = getLanguageFont(language ?? i18n.language).className;

  return (
    <NativeText
      className={className ? `${fontClassName} ${className}` : fontClassName}
      {...props}
    />
  );
}
