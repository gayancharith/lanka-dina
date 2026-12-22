import { and, asc, eq, gte, isNull } from 'drizzle-orm';

import { getHolidaysByDate, type HolidayType } from '@/data/holidays';
import type { Nakath } from '@/data/nakath';
import { parseNakathTime, type NakathTime } from '@/data/nakath-time';
import { pickTranslation } from '@/data/translations';
import { db } from '@/db/client';
import { nakath, reminders } from '@/db/schema';
import { toIsoDate } from '@/utils/calendar';

export const DEFAULT_REMINDER_TIME = '08:00';
export const MAX_REMINDER_NOTE_LENGTH = 100;

export type SavedDayReminder = {
  id: number;
  date: string;
  time: string;
  note: string | null;
};

export type DayReminderInput = {
  date: string;
  time: string;
  note: string;
  holidayId: string | null;
};

const isDayReminder = and(eq(reminders.kind, 'custom'), isNull(reminders.nakathId));

const savedDayReminderColumns = {
  id: reminders.id,
  date: reminders.date,
  time: reminders.time,
  note: reminders.note,
};

function cleanNote(note: string): string | null {
  return note.trim().slice(0, MAX_REMINDER_NOTE_LENGTH) || null;
}

export function getDayReminder(id: number): SavedDayReminder | null {
  return (
    db
      .select(savedDayReminderColumns)
      .from(reminders)
      .where(and(isDayReminder, eq(reminders.id, id)))
      .get() ?? null
  );
}

export function getDayRemindersOn(isoDate: string): SavedDayReminder[] {
  return db
    .select(savedDayReminderColumns)
    .from(reminders)
    .where(and(isDayReminder, eq(reminders.date, isoDate)))
    .orderBy(asc(reminders.time), asc(reminders.id))
    .all();
}

export function insertDayReminderRow({ date, time, note, holidayId }: DayReminderInput): void {
  db.insert(reminders)
    .values({ date, time, note: cleanNote(note), kind: 'custom', holidayId })
    .run();
}

export function updateDayReminderRow(
  id: number,
  { date, time, note, holidayId }: DayReminderInput,
): void {
  db.update(reminders)
    .set({ date, time, note: cleanNote(note), holidayId })
    .where(and(isDayReminder, eq(reminders.id, id)))
    .run();
}

export function deleteDayReminderRow(id: number): void {
  db.delete(reminders)
    .where(and(isDayReminder, eq(reminders.id, id)))
    .run();
}

export type DayReminder = {
  kind: 'day';
  id: number;
  date: string;
  time: string;
  holidayName?: string;
  holidayType?: HolidayType;
  note?: string;
};

export type NakathReminder = {
  kind: 'nakath';
  nakathId: string;
  name: string;
  starts: NakathTime;
};

export type ScheduledReminder = DayReminder | NakathReminder;

export function getDayReminders(fromIsoDate: string, language: string): DayReminder[] {
  return db
    .select()
    .from(reminders)
    .where(and(isDayReminder, gte(reminders.date, fromIsoDate)))
    .orderBy(asc(reminders.date), asc(reminders.time), asc(reminders.id))
    .all()
    .map((row) => {
      const [holiday] = getHolidaysByDate(row.date, language);
      return {
        kind: 'day',
        id: row.id,
        date: row.date,
        time: row.time,
        ...(holiday ? { holidayName: holiday.name, holidayType: holiday.type } : {}),
        ...(row.note ? { note: row.note } : {}),
      };
    });
}

export function getNakathReminders(language: string): NakathReminder[] {
  return db
    .select({ nakath })
    .from(reminders)
    .innerJoin(nakath, eq(reminders.nakathId, nakath.id))
    .orderBy(asc(nakath.startsAt))
    .all()
    .map(({ nakath: row }) => ({
      kind: 'nakath',
      nakathId: row.id,
      name: pickTranslation(language, { en: row.nameEn, si: row.nameSi, ta: row.nameTa }),
      starts: parseNakathTime(row.startsAt),
    }));
}

export function getNakathReminderIds(): Set<string> {
  const rows = db.select({ nakathId: reminders.nakathId }).from(reminders).all();
  return new Set(rows.flatMap((row) => (row.nakathId ? [row.nakathId] : [])));
}

export function saveNakathReminder(item: Nakath, enabled: boolean): void {
  db.delete(reminders).where(eq(reminders.nakathId, item.id)).run();
  if (!enabled) return;

  const { date, clockTime: time = '00:00' } = item.starts.sriLankaClock();
  db.insert(reminders)
    .values({ nakathId: item.id, date: toIsoDate(date), time, kind: 'custom' })
    .run();
}
