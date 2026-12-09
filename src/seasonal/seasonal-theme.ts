import { and, gte, lte } from 'drizzle-orm';

import { db } from '@/db/client';
import { holidays, seasonalThemes } from '@/db/schema';
import {
  MAX_DAYS_AROUND_HOLIDAY,
  SEASONAL_EFFECTS,
  type DateRangeThemeRule,
  type HolidayThemeRule,
  type SeasonalEffect,
  type ThemeRule,
} from '@/seasonal/theme-rules';
import { getDaysBetween, parseIsoDate, toIsoDate } from '@/utils/calendar';

export type HolidayDate = { id: string; date: string };

function isKnownEffect(effect: string): effect is SeasonalEffect {
  return SEASONAL_EFFECTS.includes(effect as SeasonalEffect);
}

function firstKnownEffect<Rule extends ThemeRule>(
  rules: Rule[],
  applies: (rule: Rule) => boolean,
): SeasonalEffect | null {
  for (const rule of rules) {
    if (isKnownEffect(rule.effect) && applies(rule)) return rule.effect;
  }
  return null;
}

function isHolidayRule(rule: ThemeRule): rule is HolidayThemeRule {
  return 'holiday' in rule;
}

function isDateRangeRule(rule: ThemeRule): rule is DateRangeThemeRule {
  return 'from' in rule;
}

function holidayKey(holidayId: string): string {
  return holidayId.replace(/^\d{4}-/, '');
}

function isAroundHoliday(date: Date, holiday: HolidayDate, rule: HolidayThemeRule): boolean {
  const daysFromHoliday = getDaysBetween(parseIsoDate(holiday.date), date);
  return daysFromHoliday >= -rule.daysBefore && daysFromHoliday <= rule.daysAfter;
}

function isInDateRange(date: Date, { from, to }: DateRangeThemeRule): boolean {
  const monthDay = toIsoDate(date).slice(5);
  return from <= to ? monthDay >= from && monthDay <= to : monthDay >= from || monthDay <= to;
}

export function pickSeasonalEffect(
  rules: ThemeRule[],
  nearbyHolidays: HolidayDate[],
  date: Date,
): SeasonalEffect | null {
  const isAroundItsHoliday = (rule: HolidayThemeRule) =>
    nearbyHolidays.some(
      (holiday) => holidayKey(holiday.id) === rule.holiday && isAroundHoliday(date, holiday, rule),
    );
  return (
    firstKnownEffect(rules.filter(isHolidayRule), isAroundItsHoliday) ??
    firstKnownEffect(rules.filter(isDateRangeRule), (rule) => isInDateRange(date, rule))
  );
}

function shiftDays(date: Date, days: number): string {
  return toIsoDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

export function getSeasonalEffect(date: Date): SeasonalEffect | null {
  const rules = db.select().from(seasonalThemes).get()?.rules ?? [];
  const nearbyHolidays = db
    .select({ id: holidays.id, date: holidays.date })
    .from(holidays)
    .where(
      and(
        gte(holidays.date, shiftDays(date, -MAX_DAYS_AROUND_HOLIDAY)),
        lte(holidays.date, shiftDays(date, MAX_DAYS_AROUND_HOLIDAY)),
      ),
    )
    .all();
  return pickSeasonalEffect(rules, nearbyHolidays, date);
}
