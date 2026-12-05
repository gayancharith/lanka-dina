import { and, asc, eq, isNull } from 'drizzle-orm';

import { db } from '@/db/client';
import { reminders } from '@/db/schema';

export const DEFAULT_REMINDER_TIME = '08:00';
export const MAX_REMINDER_NOTE_LENGTH = 100;

export type SavedDayReminder = {
  id: number;
  date: string;
  time: string;
  note: string | null;
};

type DayReminderInput = {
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

export function addDayReminder({ date, time, note, holidayId }: DayReminderInput): void {
  db.insert(reminders)
    .values({ date, time, note: cleanNote(note), kind: 'custom', holidayId })
    .run();
}

export function updateDayReminder(
  id: number,
  { date, time, note, holidayId }: DayReminderInput,
): void {
  db.update(reminders)
    .set({ date, time, note: cleanNote(note), holidayId })
    .where(and(isDayReminder, eq(reminders.id, id)))
    .run();
}

export function deleteDayReminder(id: number): void {
  db.delete(reminders)
    .where(and(isDayReminder, eq(reminders.id, id)))
    .run();
}
