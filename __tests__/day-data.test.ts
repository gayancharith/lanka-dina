import {
  deleteDayReminderRow,
  getDayReminder,
  getDayRemindersOn,
  getNakathReminderIds,
  insertDayReminderRow,
  saveNakathReminder,
  updateDayReminderRow,
} from '@/data/reminders';
import { getLatestAvurudu } from '@/data/nakath';

const christmas = { date: '2026-12-25', holidayId: '2026-christmas-day' };

afterEach(() => {
  for (const date of ['2026-12-25', '2026-12-26', '2027-04-14']) {
    getDayRemindersOn(date).forEach((reminder) => deleteDayReminderRow(reminder.id));
  }
});

describe('day reminders', () => {
  it('keeps several reminders on one day, soonest first', () => {
    insertDayReminderRow({ ...christmas, time: '18:00', note: 'Family dinner' });
    insertDayReminderRow({ ...christmas, time: '07:30', note: '' });

    expect(getDayRemindersOn('2026-12-25')).toEqual([
      { id: expect.any(Number), date: '2026-12-25', time: '07:30', note: null },
      { id: expect.any(Number), date: '2026-12-25', time: '18:00', note: 'Family dinner' },
    ]);
  });

  it('trims the note and caps it at 100 characters', () => {
    insertDayReminderRow({ ...christmas, time: '08:00', note: `  ${'a'.repeat(120)}  ` });

    const [reminder] = getDayRemindersOn('2026-12-25');
    expect(reminder.note).toBe('a'.repeat(100));
  });

  it('moves, edits and deletes one reminder without touching the others', () => {
    insertDayReminderRow({ ...christmas, time: '08:00', note: 'Buy flowers' });
    insertDayReminderRow({ ...christmas, time: '09:00', note: 'Call mum' });
    const [flowers, call] = getDayRemindersOn('2026-12-25');

    updateDayReminderRow(flowers.id, {
      date: '2026-12-26',
      time: '10:00',
      note: ' ',
      holidayId: null,
    });
    expect(getDayReminder(flowers.id)).toEqual({
      id: flowers.id,
      date: '2026-12-26',
      time: '10:00',
      note: null,
    });

    deleteDayReminderRow(flowers.id);
    expect(getDayReminder(flowers.id)).toBeNull();
    expect(getDayReminder(call.id)).toEqual(call);
  });

  it('keeps nakath reminders on the same date separate', () => {
    const dawn = getLatestAvurudu('en')!.items[2];
    saveNakathReminder(dawn, true);

    insertDayReminderRow({ date: '2027-04-14', time: '08:00', note: '', holidayId: null });
    getDayRemindersOn('2027-04-14').forEach((reminder) => deleteDayReminderRow(reminder.id));

    expect(getNakathReminderIds().has(dawn.id)).toBe(true);
    saveNakathReminder(dawn, false);
  });
});
