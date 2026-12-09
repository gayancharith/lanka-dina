import { and, eq, gte, lte } from 'drizzle-orm';

import { db } from '@/db/client';
import { dataSources, holidays, nakath, seasonalThemes } from '@/db/schema';
import {
  MAX_DAYS_AROUND_HOLIDAY,
  SEASONAL_EFFECTS,
  type DateRangeThemeRule,
  type HolidayThemeRule,
  type HolidayTypeThemeRule,
  type SeasonalEffect,
  type ThemeRule,
} from '@/seasonal/theme-rules';
import { getDaysBetween, parseIsoDate, toIsoDate } from '@/utils/calendar';

export type NearbyHoliday = { id: string; date: string; type: string };

type HolidayAnchoredRule = HolidayThemeRule | HolidayTypeThemeRule;

function isKnownEffect(effect: string): effect is SeasonalEffect {
  return SEASONAL_EFFECTS.includes(effect as SeasonalEffect);
}

function isHolidayAnchored(rule: ThemeRule): rule is HolidayAnchoredRule {
  return 'holiday' in rule || 'holidayType' in rule;
}

function isDateRangeRule(rule: ThemeRule): rule is DateRangeThemeRule {
  return 'from' in rule;
}

function holidayKey(holidayId: string): string {
  return holidayId.replace(/^\d{4}-/, '');
}

function isRulesHoliday(rule: HolidayAnchoredRule, holiday: NearbyHoliday): boolean {
  if ('holidayType' in rule) return holiday.type === rule.holidayType;
  const keys = typeof rule.holiday === 'string' ? [rule.holiday] : rule.holiday;
  return keys.includes(holidayKey(holiday.id));
}

function isInDateRange(date: Date, { from, to }: DateRangeThemeRule): boolean {
  const monthDay = toIsoDate(date).slice(5);
  return from <= to ? monthDay >= from && monthDay <= to : monthDay >= from || monthDay <= to;
}

type HolidayMatch = {
  effect: SeasonalEffect;
  rule: HolidayAnchoredRule;
  holiday: NearbyHoliday;
  distance: number;
};

function pickHolidayMatch(
  rules: ThemeRule[],
  nearbyHolidays: NearbyHoliday[],
  date: Date,
): HolidayMatch | null {
  let closest: HolidayMatch | null = null;
  for (const rule of rules) {
    if (!isHolidayAnchored(rule) || !isKnownEffect(rule.effect)) continue;
    for (const holiday of nearbyHolidays) {
      if (!isRulesHoliday(rule, holiday)) continue;
      const daysFromHoliday = getDaysBetween(parseIsoDate(holiday.date), date);
      if (daysFromHoliday < -rule.daysBefore || daysFromHoliday > rule.daysAfter) continue;
      const distance = Math.abs(daysFromHoliday);
      if (!closest || distance < closest.distance) {
        closest = { effect: rule.effect, rule, holiday, distance };
      }
    }
  }
  return closest;
}

export function pickSeasonalEffect(
  rules: ThemeRule[],
  nearbyHolidays: NearbyHoliday[],
  date: Date,
): SeasonalEffect | null {
  const holidayMatch = pickHolidayMatch(rules, nearbyHolidays, date);
  if (holidayMatch) return holidayMatch.effect;
  const dateRangeRule = rules.find(
    (rule) => isDateRangeRule(rule) && isKnownEffect(rule.effect) && isInDateRange(date, rule),
  );
  return (dateRangeRule?.effect as SeasonalEffect | undefined) ?? null;
}

function shiftDays(date: Date, days: number): string {
  return toIsoDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

function getNearbyHolidays(date: Date): NearbyHoliday[] {
  return db
    .select({ id: holidays.id, date: holidays.date, type: holidays.type })
    .from(holidays)
    .where(
      and(
        gte(holidays.date, shiftDays(date, -MAX_DAYS_AROUND_HOLIDAY)),
        lte(holidays.date, shiftDays(date, MAX_DAYS_AROUND_HOLIDAY)),
      ),
    )
    .all();
}

function getNakathStart(year: number, key: string): string | undefined {
  return db
    .select({ startsAt: nakath.startsAt })
    .from(nakath)
    .where(and(eq(nakath.year, year), eq(nakath.key, key)))
    .get()?.startsAt;
}

function getCountdownNakathStart(year: number): string | undefined {
  const countdownKey = db
    .select({ countdownKey: dataSources.countdownKey })
    .from(dataSources)
    .where(and(eq(dataSources.dataset, 'nakath'), eq(dataSources.year, year)))
    .get()?.countdownKey;
  return countdownKey ? getNakathStart(year, countdownKey) : undefined;
}

function toLocalTime(isoDateTime: string): Date {
  const [isoDate, clockTime = '00:00'] = isoDateTime.split('T');
  const [hours, minutes] = clockTime.split(':').map(Number);
  const time = parseIsoDate(isoDate);
  time.setHours(hours, minutes);
  return time;
}

function isLit({ rule, holiday }: HolidayMatch, now: Date): boolean {
  if (!('litFromNakath' in rule) || !rule.litFromNakath) return true;
  const year = Number(holiday.date.slice(0, 4));
  const litFrom =
    getNakathStart(year, rule.litFromNakath) ?? getCountdownNakathStart(year) ?? holiday.date;
  return now >= toLocalTime(litFrom);
}

export type SeasonalTheme = { effect: SeasonalEffect; lit: boolean };

export function getSeasonalTheme(now: Date): SeasonalTheme | null {
  const rules = db.select().from(seasonalThemes).get()?.rules ?? [];
  const nearbyHolidays = getNearbyHolidays(now);
  const holidayMatch = pickHolidayMatch(rules, nearbyHolidays, now);
  if (holidayMatch) return { effect: holidayMatch.effect, lit: isLit(holidayMatch, now) };
  const effect = pickSeasonalEffect(rules, nearbyHolidays, now);
  return effect ? { effect, lit: true } : null;
}

export function getSeasonalEffect(date: Date): SeasonalEffect | null {
  return getSeasonalTheme(date)?.effect ?? null;
}
