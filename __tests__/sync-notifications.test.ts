import Storage from 'expo-sqlite/kv-store';
import * as Notifications from 'expo-notifications';

import { insertDayReminderRow, deleteDayReminderRow, getDayRemindersOn } from '@/data/reminders';
import { syncNotifications } from '@/notifications/sync-notifications';
import { saveSettings, loadSettings } from '@/settings/settings-storage';

const mocked = jest.mocked(Notifications);

function scheduledIds(): string[] {
  return mocked.scheduleNotificationAsync.mock.calls.map(([request]) => request.identifier!);
}

beforeEach(() => {
  (Storage as unknown as { clear: () => void }).clear();
  saveSettings({ ...loadSettings(), languageChosen: true });
  jest.clearAllMocks();
  jest.useFakeTimers({ now: new Date(2026, 10, 9, 9, 0), doNotFake: ['nextTick', 'setImmediate'] });
});

afterEach(() => {
  getDayRemindersOn('2026-12-25').forEach((reminder) => deleteDayReminderRow(reminder.id));
  jest.useRealTimers();
});

describe('syncNotifications', () => {
  it('schedules nothing and creates no channel before a language is chosen', async () => {
    (Storage as unknown as { clear: () => void }).clear();

    await syncNotifications();

    expect(mocked.setNotificationChannelAsync).not.toHaveBeenCalled();
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('replaces every scheduled notification with the current plan', async () => {
    insertDayReminderRow({ date: '2026-12-25', time: '07:00', note: '', holidayId: null });
    const [christmasReminder] = getDayRemindersOn('2026-12-25');

    await syncNotifications();

    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalled();
    expect(scheduledIds()).toEqual([
      'poya-2026-ill-full-moon-poya-day',
      'poya-2026-unduwap-full-moon-poya-day',
      `reminder-${christmasReminder.id}`,
      'poya-2027-duruthu-full-moon-poya-day',
      'poya-2027-navam-full-moon-poya-day',
      'poya-2027-medin-full-moon-poya-day',
      'poya-2027-bak-full-moon-poya-day',
      'poya-2027-vesak-full-moon-poya-day',
      'poya-2027-poson-full-moon-poya-day',
      'poya-2027-esala-full-moon-poya-day',
      'poya-2027-nikini-full-moon-poya-day',
      'poya-2027-binara-full-moon-poya-day',
      'poya-2027-vap-full-moon-poya-day',
      'poya-2027-ill-full-moon-poya-day',
      'poya-2027-unduwap-full-moon-poya-day',
    ]);
  });

  it('schedules long weekends only when turned on', async () => {
    saveSettings({ ...loadSettings(), poyaReminders: false, longWeekendReminders: true });

    await syncNotifications();

    expect(scheduledIds()).toEqual([
      'long-weekend-2026-12-25',
      'long-weekend-2027-01-15',
      'long-weekend-2027-01-22',
      'long-weekend-2027-03-20',
      'long-weekend-2027-03-26',
      'long-weekend-2027-05-15',
      'long-weekend-2027-06-18',
      'long-weekend-2027-08-14',
      'long-weekend-2027-10-15',
      'long-weekend-2027-12-11',
    ]);
  });

  it('does not ask for permission on its own', async () => {
    mocked.getPermissionsAsync.mockResolvedValueOnce({
      granted: false,
      canAskAgain: true,
    } as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>);

    await syncNotifications();

    expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('asks for permission when the user turns a reminder on', async () => {
    mocked.getPermissionsAsync.mockResolvedValueOnce({
      granted: false,
      canAskAgain: true,
    } as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>);

    await syncNotifications({ askPermission: true });

    expect(mocked.requestPermissionsAsync).toHaveBeenCalled();
    expect(scheduledIds()).not.toEqual([]);
  });
});
