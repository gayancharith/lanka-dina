export const MAX_DAYS_AROUND_HOLIDAY = 30;

export const SEASONAL_EFFECTS = ['snow', 'lanterns'] as const;

export type SeasonalEffect = (typeof SEASONAL_EFFECTS)[number];

type ThemeRuleBase = { id: string; effect: string };

export type HolidayThemeRule = ThemeRuleBase & {
  holiday: string;
  daysBefore: number;
  daysAfter: number;
};

export type DateRangeThemeRule = ThemeRuleBase & { from: string; to: string };

export type ThemeRule = HolidayThemeRule | DateRangeThemeRule;
