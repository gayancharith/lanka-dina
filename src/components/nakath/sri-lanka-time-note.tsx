import { useTranslation } from 'react-i18next';

import { Text } from '@/components/text';
import { getSriLankaClockOffsetMs } from '@/utils/sri-lanka-time';

export function SriLankaTimeNote() {
  const { t } = useTranslation();
  if (getSriLankaClockOffsetMs() === 0) return null;
  return <Text className="text-xs text-text-muted">{t('nakath.sriLankaTime')}</Text>;
}
