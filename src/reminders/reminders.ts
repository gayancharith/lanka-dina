import type { Nakath } from '@/data/nakath';
import {
  deleteDayReminderRow,
  getDayReminders,
  getNakathReminders,
  insertDayReminderRow,
  saveNakathReminder,
  updateDayReminderRow,
  type DayReminderInput,
  type ScheduledReminder,
} from '@/data/reminders';
import { syncNotifications } from '@/notifications/sync-notifications';
import { toIsoDate } from '@/utils/calendar';

export {
  DEFAULT_REMINDER_TIME,
  getDayReminder,
  getDayRemindersOn,
  getNakathReminderIds,
  MAX_REMINDER_NOTE_LENGTH,
  type SavedDayReminder,
  type ScheduledReminder,
} from '@/data/reminders';

export function addDayReminder(input: DayReminderInput): Promise<void> {
  insertDayReminderRow(input);
  return syncNotifications({ askPermission: true });
}

export function updateDayReminder(id: number, input: DayReminderInput): Promise<void> {
  updateDayReminderRow(id, input);
  return syncNotifications({ askPermission: true });
}

export function deleteDayReminder(id: number): Promise<void> {
  deleteDayReminderRow(id);
  return syncNotifications();
}

export function setNakathReminder(nakath: Nakath, enabled: boolean): Promise<void> {
  saveNakathReminder(nakath, enabled);
  return syncNotifications({ askPermission: enabled });
}

function startsOnPhone(reminder: ScheduledReminder): string {
  if (reminder.kind === 'day') return `${reminder.date}T${reminder.time}`;
  const { date, clockTime } = reminder.starts.phoneClock();
  return clockTime ? `${toIsoDate(date)}T${clockTime}` : toIsoDate(date);
}

export function getScheduledReminders(today: string, language: string): ScheduledReminder[] {
  return [
    ...getDayReminders(today, language),
    ...getNakathReminders(language).filter((reminder) => startsOnPhone(reminder) >= today),
  ].sort((first, second) => startsOnPhone(first).localeCompare(startsOnPhone(second)));
}
