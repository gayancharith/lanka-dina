import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { getSeasonalTheme } from '@/seasonal/seasonal-theme';
import type { SeasonalEffect } from '@/seasonal/theme-rules';
import { useSettings } from '@/settings/settings-context';

export type SeasonalDisplay = { effect: SeasonalEffect; moving: boolean; lit: boolean };

const hasStillVersion: Record<SeasonalEffect, boolean> = {
  'snow': false,
  'blossoms': false,
  'avurudu-table': true,
  'lotus-petals': false,
  'lanterns': true,
  'sun-rays': true,
  'torches': true,
  'crescent': true,
  'oil-lamps': true,
  'bunting': true,
  'full-moon': true,
};

export function useSeasonalEffect(now: Date): SeasonalDisplay | null {
  const { seasonalEffects } = useSettings();
  const reduceMotion = useReduceMotion();
  const theme = seasonalEffects ? getSeasonalTheme(now) : null;

  if (!theme) return null;
  if (!reduceMotion) return { ...theme, moving: true };
  return hasStillVersion[theme.effect] ? { ...theme, moving: false } : null;
}
