export const MAX_DAYS_AROUND_HOLIDAY = 30;

export const SEASONAL_EFFECTS = [
  'snow',
  'lanterns',
  'sun-rays',
  'blossoms',
  'avurudu-table',
  'lotus-petals',
  'torches',
  'crescent',
  'oil-lamps',
  'bunting',
  'full-moon',
] as const;

export type SeasonalEffect = (typeof SEASONAL_EFFECTS)[number];

type ThemeRuleBase = { id: string; effect: string };

type DaysAround = { daysBefore: number; daysAfter: number };

export type HolidayThemeRule = ThemeRuleBase &
  DaysAround & { holiday: string | string[]; litFromNakath?: string };

export type HolidayTypeThemeRule = ThemeRuleBase & DaysAround & { holidayType: 'poya' };

export type DateRangeThemeRule = ThemeRuleBase & { from: string; to: string };

export type ThemeRule = HolidayThemeRule | HolidayTypeThemeRule | DateRangeThemeRule;
