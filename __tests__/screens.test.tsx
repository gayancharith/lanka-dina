import { router, Slot } from 'expo-router';
import Storage from 'expo-sqlite/kv-store';
import { renderRouter, screen } from 'expo-router/testing-library';
import { act, fireEvent, userEvent, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Sharing from 'expo-sharing';
import * as Speech from 'expo-speech';
import { Dimensions, Linking, Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { MONTHS_EACH_WAY } from '@/components/calendar/month-pager';
import { layout } from '@/constants/layout';
import { lagnas } from '@/constants/lagnas';
import { notifyDataUpdated } from '@/data/data-updates';
import i18n from '@/i18n';
import { applyDataFile } from '@/db/apply-data-file';
import { loadSettings, saveSettings } from '@/settings/settings-storage';
import * as sriLankaTime from '@/utils/sri-lanka-time';
import { fromSriLankaTime } from '@/utils/sri-lanka-time';

const APP_DIRECTORY = {
  appDir: 'src/app',
  overrides: { '(tabs)/_layout': () => <Slot /> },
};

beforeEach(() => {
  (Storage as unknown as { clear: () => void }).clear();
  saveSettings({ ...loadSettings(), languageChosen: true });
  jest.useFakeTimers({ now: new Date(2026, 10, 7, 9, 0), doNotFake: ['nextTick', 'setImmediate'] });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('Language picker', () => {
  beforeEach(() => {
    (Storage as unknown as { clear: () => void }).clear();
  });

  it('asks for a language in all three languages on a fresh install', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });

    expect(screen.getByText('Choose your language')).toBeOnTheScreen();
    expect(screen.getByText('ඔබේ භාෂාව තෝරන්න')).toBeOnTheScreen();
    expect(screen.getByText('உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்')).toBeOnTheScreen();
    expect(screen.queryByText('This month')).not.toBeOnTheScreen();
  });

  it('opens the calendar in the language the user taps and remembers it', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });
    try {
      await user.press(screen.getByRole('button', { name: 'සිංහල' }));

      expect(await screen.findByText('මෙම මාසය')).toBeOnTheScreen();
      expect(screen.queryByText('ඔබේ භාෂාව තෝරන්න')).not.toBeOnTheScreen();
      expect(loadSettings()).toMatchObject({ language: 'si', languageChosen: true });
    } finally {
      await act(() => i18n.changeLanguage('en'));
    }
  });

  it('shows the picker before a linked screen on a fresh install', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/settings' });

    expect(screen.getByText('Choose your language')).toBeOnTheScreen();
  });

  it('is skipped once a language is chosen', async () => {
    saveSettings({ ...loadSettings(), languageChosen: true });

    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });

    expect(screen.queryByText('Choose your language')).not.toBeOnTheScreen();
    expect(screen.getByText('This month')).toBeOnTheScreen();
  });
});

describe('Calendar screen', () => {
  it('shows the current month with its holidays', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });

    expect(screen.getByText('November')).toBeOnTheScreen();
    expect(screen.getByText('Deepawali Festival Day')).toBeOnTheScreen();
    expect(screen.getByText('Ill Full Moon Poya Day')).toBeOnTheScreen();
  });

  it('opens day detail when a holiday card is pressed', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const router = await renderRouter(APP_DIRECTORY, { initialUrl: '/' });

    await user.press(screen.getByText('Ill Full Moon Poya Day'));

    expect(router.getPathname()).toBe('/day/2026-11-24');
    expect(screen.getByText('Tuesday')).toBeOnTheScreen();
  });

  it('opens day detail when any date is pressed', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const router = await renderRouter(APP_DIRECTORY, { initialUrl: '/' });

    await user.press(screen.getByRole('link', { name: 'Wednesday, November 11' }));

    expect(router.getPathname()).toBe('/day/2026-11-11');
    expect(screen.getByText('Wednesday')).toBeOnTheScreen();
  });

  it('shows the calendar with December snow falling in the header', async () => {
    jest.setSystemTime(new Date(2026, 11, 10, 9, 0));
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });
    await act(async () => jest.advanceTimersByTime(10_000));

    expect(screen.getByRole('header', { name: 'December 10' })).toBeOnTheScreen();
    expect(screen.getByText('Christmas Day')).toBeOnTheScreen();
  });

  it('follows the dev date link, so store screenshots can show any festival day', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/?now=2027-04-14T19:00' });

    expect(screen.getByRole('header', { name: 'April 14' })).toBeOnTheScreen();
    expect(screen.getByText('April')).toBeOnTheScreen();
  });

  it('keeps a dev date preview on every screen until a link turns it off', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/?now=2027-04-10' });
    expect(screen.getByRole('header', { name: 'April 10' })).toBeOnTheScreen();

    await act(() => router.navigate('/nakath'));
    expect(screen.getByText('4 days')).toBeOnTheScreen();

    await act(() => router.navigate('/nakath?now=off'));
    expect(screen.getByText('158 days')).toBeOnTheScreen();
  });

  it('keeps the preview off when going back to the screen that started it', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/?now=2027-04-10' });
    await act(() => router.push('/day/2026-11-24?now=off'));
    await act(() => router.back());

    expect(screen.getByRole('header', { name: 'November 7' })).toBeOnTheScreen();
  });

  it('starts a new reminder on the previewed day', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/reminder/new?now=2027-01-10' });

    expect(screen.getByText(/^date: 2027-01-10T/)).toBeOnTheScreen();
  });

  it('pages to the next month', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });

    await user.press(screen.getByRole('button', { name: 'Next month' }));

    expect(screen.getByText('December')).toBeOnTheScreen();
    expect(screen.getByText('Christmas Day')).toBeOnTheScreen();
  });

  it('shows a Today button only away from the current month and jumps back with it', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });
    expect(screen.queryByRole('button', { name: 'Today' })).not.toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Next month' }));
    await user.press(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByText('January')).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Today' }));

    expect(screen.getByText('November')).toBeOnTheScreen();
    expect(screen.getByText('Deepawali Festival Day')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Today' })).not.toBeOnTheScreen();
  });

  it('swipes left to the next month and right to the previous month', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });

    await swipeToMonth(1);
    expect(screen.getByText('December')).toBeOnTheScreen();
    expect(screen.getByText('Christmas Day')).toBeOnTheScreen();

    await swipeToMonth(-1);
    expect(screen.getByText('October')).toBeOnTheScreen();
  });
});

async function swipeToMonth(monthsFromToday: number) {
  const pageWidth = Math.min(Dimensions.get('window').width, layout.columnMaxWidth);
  await act(async () => {
    fireEvent(screen.getByLabelText('Months'), 'momentumScrollEnd', {
      nativeEvent: { contentOffset: { x: (MONTHS_EACH_WAY + monthsFromToday) * pageWidth, y: 0 } },
    });
  });
}

describe('Day detail screen', () => {
  it('goes to the calendar when opened directly from a link', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const router = await renderRouter(APP_DIRECTORY, { initialUrl: '/day/2026-11-24' });

    await user.press(screen.getByRole('button', { name: 'Back to calendar' }));

    expect(router.getPathname()).toBe('/');
    expect(screen.getByText('This month')).toBeOnTheScreen();
  });

  it("shows the Rahu kalaya from that day's sunrise and sunset in Sri Lanka time, without an incomplete Maru", async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/day/2026-11-24' });

    expect(screen.getByText('2:53 PM – 4:22 PM')).toBeOnTheScreen();
    expect(screen.queryByText('Maru direction')).not.toBeOnTheScreen();
  });

  it("opens today's nakath from the Rahu kalaya card", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const router = await renderRouter(APP_DIRECTORY, { initialUrl: '/day/2026-11-24' });

    await user.press(screen.getByRole('button', { name: /Rahu kalaya/ }));

    expect(router.getPathname()).toBe('/nakath');
    expect(screen.getByText('Rahu kalaya · Saturday')).toBeOnTheScreen();
  });

  it('adds two reminders with notes to a day and deletes one', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/day/2026-12-25' });
    expect(screen.queryByText('Reminders')).not.toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Add reminder' }));
    expect(screen.getByText('New reminder')).toBeOnTheScreen();
    await user.type(screen.getByLabelText('Note'), 'Buy flowers');
    await user.press(screen.getByRole('button', { name: 'Save' }));

    await user.press(screen.getByRole('button', { name: 'Add reminder' }));
    await user.type(screen.getByLabelText('Note'), 'Call mum');
    await user.press(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Reminders')).toBeOnTheScreen();
    expect(screen.getByText('Buy flowers')).toBeOnTheScreen();
    expect(screen.getByText('Call mum')).toBeOnTheScreen();

    await user.press(screen.getByText('Buy flowers'));
    expect(screen.getByLabelText('Note')).toHaveDisplayValue('Buy flowers');
    await user.press(screen.getByRole('button', { name: 'Delete reminder' }));

    expect(screen.queryByText('Buy flowers')).not.toBeOnTheScreen();
    expect(screen.getByText('Call mum')).toBeOnTheScreen();
  });

  it('offers no new reminder on a past day', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/day/2026-11-01' });

    expect(screen.queryByRole('button', { name: 'Add reminder' })).not.toBeOnTheScreen();
  });

  it('lists every holiday on a shared date', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/day/2026-05-01' });

    expect(screen.getByText('Vesak Full Moon Poya Day')).toBeOnTheScreen();
    expect(screen.getByText("May Day (International Workers' Day)")).toBeOnTheScreen();
  });

  it.each([['/day/foo'], ['/day/2026-13-45']])(
    'shows a fallback for the invalid date %s',
    async (url) => {
      await renderRouter(APP_DIRECTORY, { initialUrl: url });

      expect(screen.getByText("This date doesn't exist")).toBeOnTheScreen();
      expect(screen.getByRole('button', { name: 'Back to calendar' })).toBeOnTheScreen();
    },
  );
});

describe('Upcoming screen', () => {
  it('counts down to upcoming holidays and filters by type', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/upcoming' });

    expect(screen.getByText('Tomorrow')).toBeOnTheScreen();
    expect(screen.getByText('In 17 days')).toBeOnTheScreen();

    await user.press(screen.getByRole('radio', { name: 'Poya' }));

    expect(screen.queryByText('Deepawali Festival Day')).not.toBeOnTheScreen();
    expect(screen.getAllByText('Ill Full Moon Poya Day')).toHaveLength(2);
  });
});

describe('Upcoming screen at midnight', () => {
  it('updates the countdown when the day changes', async () => {
    jest.setSystemTime(new Date(2026, 10, 7, 23, 59, 30));
    await renderRouter(APP_DIRECTORY, { initialUrl: '/upcoming' });
    expect(screen.getByText('Tomorrow')).toBeOnTheScreen();

    await act(async () => {
      jest.advanceTimersByTime(60 * 1000);
    });

    expect(screen.getByText('Today')).toBeOnTheScreen();
    expect(screen.getByText('In 16 days')).toBeOnTheScreen();
  });
});

describe('Settings screen', () => {
  it('lists the source of each holiday year', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/settings' });

    expect(
      screen.getByText('2026 · Central Bank of Sri Lanka · Bank holidays 2026'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('2027 · Central Bank of Sri Lanka · Bank holidays 2027'),
    ).toBeOnTheScreen();
    expect(screen.getAllByText('Updated Nov 29, 2026')).toHaveLength(2);
  });

  it('shows a newly downloaded holiday year without reopening the screen', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/settings' });

    await act(async () => {
      applyDataFile({
        dataset: 'holidays',
        year: 2028,
        version: 1,
        source: { en: 'Holidays gazette 2028' },
        retrievedAt: '2027-11-01',
        items: [],
      });
      notifyDataUpdated();
    });

    expect(screen.getByText('2028 · Holidays gazette 2028')).toBeOnTheScreen();
  });

  it('opens the privacy policy page', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/settings' });

    await user.press(screen.getByRole('link', { name: 'Privacy policy' }));

    expect(openURL).toHaveBeenCalledWith('https://lankadina.gayanwitharana.com/privacy.html');
  });

  it('turns seasonal effects off and on', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/settings' });
    const seasonalEffects = () => screen.getByRole('switch', { name: 'Seasonal effects' });

    expect(seasonalEffects()).toBeChecked();
    await act(() => fireEvent(seasonalEffects(), 'valueChange', false));
    expect(seasonalEffects()).not.toBeChecked();
    expect(loadSettings().seasonalEffects).toBe(false);

    await act(() => fireEvent(seasonalEffects(), 'valueChange', true));
    expect(seasonalEffects()).toBeChecked();
    expect(loadSettings().seasonalEffects).toBe(true);
  });

  it('saves the chosen week start', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/settings' });

    await user.press(screen.getByRole('radio', { name: 'Monday' }));

    expect(screen.getByRole('radio', { name: 'Monday' })).toBeChecked();
    expect(JSON.parse(Storage.getItemSync('settings')!)).toMatchObject({ weekStartsOn: 1 });
  });
});

describe('Nakath screen', () => {
  it('counts down to the nakath the data names and lists the nakath', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    expect(screen.getByText('Sinhala & Tamil New Year 2027')).toBeOnTheScreen();
    expect(screen.getByText('Dawn of the New Year in')).toBeOnTheScreen();
    expect(screen.getByText('158 days')).toBeOnTheScreen();
    expect(screen.getByText('Lighting the hearth and cooking')).toBeOnTheScreen();
    expect(
      screen.getByText('Face north · Wear green · Milk rice with mung and a kavili'),
    ).toBeOnTheScreen();
  });

  it('shows each nakath at the same moment on the phone clock, wherever the phone is', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    const dawn = fromSriLankaTime('2027-04-14', '15:29');
    const onPhone = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(
      dawn,
    );
    expect(screen.getAllByText(onPhone).length).toBeGreaterThan(0);
  });

  it('names the nakath source after the last nakath, as plain text', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });
    const source =
      'Department of Cultural Affairs · Ministry of Buddhasasana, Religious and Cultural Affairs';
    const [lastNakathDetail, sourceLine] = screen.getAllByText(
      /Yellow or gold clothes|Department of Cultural Affairs/,
    );

    expect(lastNakathDetail).toHaveTextContent('Face north · Wear yellow · Yellow or gold clothes');
    expect(sourceLine).toHaveTextContent(source);
    expect(screen.queryByRole('link', { name: source })).not.toBeOnTheScreen();
  });

  it('turns a nakath reminder on and off with its bell', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });
    const bell = () =>
      screen.getByRole('switch', { name: 'Remind me: Lighting the hearth and cooking' });

    await user.press(bell());
    expect(bell()).toBeChecked();

    await user.press(bell());
    expect(bell()).not.toBeChecked();
  });

  it('schedules a nakath bell reminder, asking for permission, and cancels it', async () => {
    const notifications = jest.mocked(Notifications);
    type Permission = Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>;
    notifications.getPermissionsAsync.mockResolvedValue({
      granted: false,
      canAskAgain: true,
    } as Permission);
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });
    const bell = () =>
      screen.getByRole('switch', { name: 'Remind me: Lighting the hearth and cooking' });
    const scheduledHearth = () =>
      notifications.scheduleNotificationAsync.mock.calls.filter(
        ([request]) => request.identifier === 'nakath-2027-lighting-the-hearth',
      );

    try {
      jest.clearAllMocks();
      await user.press(bell());
      await waitFor(() => expect(scheduledHearth()).toHaveLength(1));
      expect(notifications.requestPermissionsAsync).toHaveBeenCalled();

      notifications.getPermissionsAsync.mockResolvedValue({
        granted: true,
        canAskAgain: true,
      } as Permission);
      jest.clearAllMocks();
      await user.press(bell());
      await waitFor(() => expect(notifications.scheduleNotificationAsync).toHaveBeenCalled());
      expect(scheduledHearth()).toHaveLength(0);
      expect(notifications.requestPermissionsAsync).not.toHaveBeenCalled();
    } finally {
      notifications.getPermissionsAsync.mockResolvedValue({
        granted: true,
        canAskAgain: true,
      } as Permission);
    }
  });

  it('opens the share preview from the countdown card', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const router = await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    await user.press(screen.getByRole('button', { name: 'Share' }));

    expect(router.getPathname()).toBe('/nakath-share');
  });
});

describe('Avurudu read aloud', () => {
  const spoken = () =>
    jest.mocked(Speech.speak).mock.calls.map(([text]) => text.replace(/ /g, ' '));
  const readAloud = () => screen.getByRole('switch', { name: 'Read aloud' });

  beforeEach(() => {
    jest.setSystemTime(fromSriLankaTime('2027-04-14', '18:00'));
    jest.mocked(Speech.speak).mockClear();
  });

  it('is hidden outside the Avurudu window', async () => {
    jest.setSystemTime(new Date(2026, 10, 7, 9, 0));
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    expect(screen.queryByRole('switch', { name: 'Read aloud' })).not.toBeOnTheScreen();
  });

  it('names the next nakath, warns 15 minutes before and speaks again on time, on a phone in Sri Lanka', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    await user.press(await screen.findByRole('switch', { name: 'Read aloud' }));

    expect(readAloud()).toBeChecked();
    expect(activateKeepAwakeAsync).toHaveBeenCalled();
    expect(screen.getByText(/Screen stays on\. Next: Apr 14, 6:18/)).toBeOnTheScreen();
    expect(spoken()).toEqual([
      'Next: Lighting the hearth and cooking, April 14 at 6:18 in the evening.',
    ]);

    await act(async () => jest.advanceTimersByTime(3 * 60_000));
    expect(spoken()[1]).toBe(
      'In 15 minutes: Lighting the hearth and cooking at 6:18 in the evening. Face north. Wear green. Milk rice with mung and a kavili.',
    );

    await act(async () => jest.advanceTimersByTime(15 * 60_000));
    expect(spoken()[2]).toBe("It's time: Lighting the hearth and cooking. Face north. Wear green.");
  });

  it('warns 15 minutes before a nakath and speaks again on time, wherever the phone is', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    await user.press(await screen.findByRole('switch', { name: 'Read aloud' }));
    await act(async () => jest.advanceTimersByTime(3 * 60_000 - 1_000));
    expect(spoken()).toHaveLength(1);

    await act(async () => jest.advanceTimersByTime(1_000));
    expect(spoken()[1]).toMatch(/^In 15 minutes: Lighting the hearth and cooking /);

    await act(async () => jest.advanceTimersByTime(15 * 60_000 - 1_000));
    expect(spoken()).toHaveLength(2);

    await act(async () => jest.advanceTimersByTime(1_000));
    expect(spoken()[2]).toMatch(/^It's time: Lighting the hearth and cooking\./);
  });

  it('counts the minutes left when turned on less than 15 minutes before, wherever the phone is', async () => {
    jest.setSystemTime(fromSriLankaTime('2027-04-14', '18:10'));
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    await user.press(await screen.findByRole('switch', { name: 'Read aloud' }));

    expect(spoken()[0]).toMatch(/^In 8 minutes: Lighting the hearth and cooking /);
  });

  it('stops speaking and lets the screen sleep when turned off', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    await user.press(await screen.findByRole('switch', { name: 'Read aloud' }));
    await user.press(readAloud());

    expect(readAloud()).not.toBeChecked();
    expect(Speech.stop).toHaveBeenCalled();
    expect(deactivateKeepAwake).toHaveBeenCalled();
  });

  it('reads the full warning when turned on less than 15 minutes before a nakath, on a phone in Sri Lanka', async () => {
    jest.setSystemTime(fromSriLankaTime('2027-04-14', '18:10'));
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    await user.press(await screen.findByRole('switch', { name: 'Read aloud' }));

    expect(spoken()[0]).toMatch(
      /^In 8 minutes: Lighting the hearth and cooking at 6:18 in the evening\./,
    );
  });

  it('says when the last nakath has passed and switches itself off', async () => {
    jest.setSystemTime(fromSriLankaTime('2027-04-22', '11:30'));
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    await user.press(await screen.findByRole('switch', { name: 'Read aloud' }));
    await act(async () => jest.advanceTimersByTime(8 * 60_000));

    expect(spoken().slice(-2)).toEqual([
      "It's time: Planting. Face north. Wear yellow.",
      'That was the last nakath.',
    ]);
    expect(screen.queryByRole('switch', { name: 'Read aloud' })).not.toBeOnTheScreen();
  });

  it('reads Sinhala times on a 12-hour clock with the time of day, on a phone in Sri Lanka', async () => {
    jest
      .mocked(Speech.getAvailableVoicesAsync)
      .mockResolvedValueOnce([
        { identifier: 'si-lk-voice', name: 'si-lk-voice', quality: 'Default', language: 'si-LK' },
      ] as Speech.Voice[]);
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await act(() => i18n.changeLanguage('si'));
    try {
      await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

      await user.press(await screen.findByRole('switch', { name: 'හඬින් කියවන්න' }));

      expect(spoken()).toEqual([
        expect.stringMatching(/^ඊළඟ නැකත: ආහාර පිසීම, .+ සවස හයයි දහඅටට\.$/),
      ]);
      expect(Speech.speak).toHaveBeenCalledWith(expect.any(String), { language: 'si-LK' });
    } finally {
      await act(() => i18n.changeLanguage('en'));
    }
  });

  it('reads in English when the phone has no Sinhala voice, on a phone in Sri Lanka', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await act(() => i18n.changeLanguage('si'));
    try {
      await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

      await user.press(await screen.findByRole('switch', { name: 'හඬින් කියවන්න' }));

      expect(spoken()).toEqual([
        'Next: Lighting the hearth and cooking, April 14 at 6:18 in the evening.',
      ]);
      expect(Speech.speak).toHaveBeenCalledWith(expect.any(String), { language: 'en-US' });
    } finally {
      await act(() => i18n.changeLanguage('en'));
    }
  });
});

describe('Nakath share screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const source =
    'Department of Cultural Affairs · Ministry of Buddhasasana, Religious and Cultural Affairs';

  it('previews the image with every nakath in Sri Lanka time, the source and the app name', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath-share' });

    expect(screen.getByText('Sinhala & Tamil New Year 2027')).toBeOnTheScreen();
    expect(screen.getAllByText('Dawn of the New Year')).toHaveLength(2);
    expect(screen.getByText('Apr 14 · 3:29 PM')).toBeOnTheScreen();
    expect(screen.getByText('Planting')).toBeOnTheScreen();
    expect(screen.getByText('Face north · Wear yellow · Yellow or gold clothes')).toBeOnTheScreen();
    expect(screen.getByText(source)).toBeOnTheScreen();
    expect(screen.getByText('Shared from Lankadina')).toBeOnTheScreen();
  });

  it('shares the preview as a PNG image', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath-share' });

    await user.press(screen.getByRole('button', { name: 'Share image' }));

    expect(captureRef).toHaveBeenCalledWith(expect.anything(), {
      format: 'png',
      result: 'tmpfile',
    });
    expect(Sharing.shareAsync).toHaveBeenCalledWith('file:///tmp/nakath.png', {
      mimeType: 'image/png',
      UTI: 'public.png',
      dialogTitle: 'Sinhala & Tamil New Year 2027',
    });
  });

  it('shares the list as text in Sri Lanka time', async () => {
    const share = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath-share' });

    await user.press(screen.getByRole('button', { name: 'Share as text' }));

    const { message } = share.mock.calls[0][0] as { message: string };
    expect(message).toContain('Sinhala & Tamil New Year 2027');
    expect(message).toContain(
      'Apr 14 6:18 PM · Lighting the hearth and cooking · Face north · Wear green',
    );
    expect(message).toContain(source);
  });

  it('says the shared times are Sri Lanka time when shared from abroad', async () => {
    jest.spyOn(sriLankaTime, 'getSriLankaClockOffsetMs').mockReturnValue(-12.5 * 60 * 60_000);
    const share = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath-share' });

    expect(screen.getByText('Times are Sri Lanka time')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Share as text' }));
    const { message } = share.mock.calls[0][0] as { message: string };
    expect(message).toContain('Times are Sri Lanka time');
  });

  it('falls back to text when the phone cannot share files', async () => {
    jest.mocked(Sharing.isAvailableAsync).mockResolvedValueOnce(false);
    const share = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath-share' });

    await user.press(screen.getByRole('button', { name: 'Share image' }));

    expect(Sharing.shareAsync).not.toHaveBeenCalled();
    expect(share).toHaveBeenCalled();
  });

  it("shows Sri Lanka's Rahu kalaya and kala horawa for today, without an incomplete Maru", async () => {
    jest.setSystemTime(fromSriLankaTime('2026-11-07', '09:00'));
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });

    await user.press(screen.getByRole('radio', { name: 'Today' }));

    expect(screen.getByText('Rahu kalaya · Saturday')).toBeOnTheScreen();
    expect(screen.getByText('8:56 AM – 10:25 AM')).toBeOnTheScreen();
    expect(screen.getByText('Now')).toBeOnTheScreen();
    expect(screen.getByText('Calculated from Colombo sunrise and sunset')).toBeOnTheScreen();
    expect(screen.queryByText('Maru direction')).not.toBeOnTheScreen();
    expect(screen.getByText('Sun')).toBeOnTheScreen();
  });

  it('says Rahu kalaya is Sri Lanka time on a phone abroad', async () => {
    const losAngelesBehindSriLanka = 13.5 * 60 * 60 * 1000;
    jest.spyOn(sriLankaTime, 'getSriLankaClockOffsetMs').mockReturnValue(losAngelesBehindSriLanka);
    await renderRouter(APP_DIRECTORY, { initialUrl: '/day/2026-11-24' });

    expect(screen.getByText('2:53 PM – 4:22 PM')).toBeOnTheScreen();
    expect(screen.getByText('Times are Sri Lanka time')).toBeOnTheScreen();
  });

  it('leaves the Sri Lanka time note out when the phone is on Sri Lanka time', async () => {
    jest.spyOn(sriLankaTime, 'getSriLankaClockOffsetMs').mockReturnValue(0);
    await renderRouter(APP_DIRECTORY, { initialUrl: '/day/2026-11-24' });

    expect(screen.queryByText('Times are Sri Lanka time')).not.toBeOnTheScreen();
  });

  it('shows aya-waya once a lagna is set', async () => {
    applyDataFile({
      dataset: 'aya-waya',
      year: 2027,
      version: 1,
      source: { en: 'Almanac 2027' },
      retrievedAt: '2026-12-01',
      items: lagnas.map((lagna) => ({ lagna, aya: 8, waya: 5 })),
    });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath?view=today' });

    await user.press(screen.getByRole('button', { name: 'Set lagna' }));
    await user.press(screen.getByRole('radio', { name: 'Simha' }));

    expect(screen.getByText('Simha lagna · 2027')).toBeOnTheScreen();
    expect(screen.getByText('Income (aya)')).toBeOnTheScreen();
    expect(JSON.parse(Storage.getItemSync('settings')!)).toMatchObject({ lagna: 'simha' });
  });
});

describe('Reminders screen', () => {
  it('turns automatic reminders on and off', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/reminders' });

    expect(screen.getByRole('switch', { name: 'Every Poya day' })).toBeChecked();
    expect(screen.getByText('Evening before, 7:00 PM')).toBeOnTheScreen();

    await act(() =>
      fireEvent(screen.getByRole('switch', { name: 'Long weekends' }), 'valueChange', true),
    );

    expect(screen.getByRole('switch', { name: 'Long weekends' })).toBeChecked();
    expect(JSON.parse(Storage.getItemSync('settings')!)).toMatchObject({
      longWeekendReminders: true,
    });
  });

  it('lists reminders set on days and nakath, soonest first, on a phone in Sri Lanka', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });
    await user.press(
      screen.getByRole('switch', { name: 'Remind me: Lighting the hearth and cooking' }),
    );

    await act(() => router.push('/day/2026-11-24'));
    await user.press(screen.getByRole('button', { name: 'Add reminder' }));
    await user.press(screen.getByRole('button', { name: 'Save' }));
    await act(() => router.navigate('/reminders'));

    expect(screen.getByText('Ill Full Moon Poya Day')).toBeOnTheScreen();
    expect(screen.getByText('Tue, Nov 24 · 8:00 AM')).toBeOnTheScreen();
    expect(screen.getByText('Lighting the hearth and cooking')).toBeOnTheScreen();
    expect(screen.getByText('Wed, Apr 14 · 6:18 PM')).toBeOnTheScreen();
  });

  it('lists a nakath and a day reminder in the order they happen on the phone', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath' });
    await user.press(
      screen.getByRole('switch', { name: 'Remind me: Work, transactions, first meal' }),
    );

    await act(() => router.push('/day/2027-04-14'));
    await user.press(screen.getByRole('button', { name: 'Add reminder' }));
    await user.type(screen.getByLabelText('Note'), 'Call home');
    await user.press(screen.getByRole('button', { name: 'Save' }));
    await act(() => router.navigate('/reminders'));

    const nakathFirst = fromSriLankaTime('2027-04-14', '20:18') < new Date(2027, 3, 14, 8, 0);
    const titles = screen
      .getAllByText(/^(Work, transactions, first meal|Call home)$/)
      .map((title) => title.props.children);
    expect(titles).toEqual(
      nakathFirst
        ? ['Work, transactions, first meal', 'Call home']
        : ['Call home', 'Work, transactions, first meal'],
    );
  });

  it('creates a reminder from the + button', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/reminders' });

    await user.press(screen.getByRole('button', { name: 'New reminder' }));
    await user.press(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Reminder for Sat, Nov 7')).toBeOnTheScreen();
  });

  it('shows the note as the title and opens the reminder to edit it', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/reminders' });

    await user.press(screen.getByRole('button', { name: 'New reminder' }));
    await user.type(screen.getByLabelText('Note'), 'Pay the electricity bill');
    await user.press(screen.getByRole('button', { name: 'Save' }));
    await user.press(screen.getByText('Pay the electricity bill'));
    await user.clear(screen.getByLabelText('Note'));
    await user.type(screen.getByLabelText('Note'), 'Pay the water bill');
    await user.press(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Pay the water bill')).toBeOnTheScreen();
    expect(screen.queryByText('Pay the electricity bill')).not.toBeOnTheScreen();
  });

  it('says so when a reminder no longer exists', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/reminder/999' });

    expect(screen.getByText('This reminder no longer exists')).toBeOnTheScreen();
  });
});

describe('Nakath screen in a year without aya-waya', () => {
  it('hides the aya-waya card', async () => {
    applyDataFile({
      dataset: 'nakath',
      year: 2032,
      version: 1,
      source: { en: 'Ministry of Buddhasasana, Religious and Cultural Affairs' },
      retrievedAt: '2032-03-01',
      items: [
        {
          id: '2032-dawn',
          key: 'dawn',
          sortOrder: 1,
          nameEn: 'Dawn',
          startsAt: '2032-04-14T09:00',
        },
      ],
    });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath?view=today' });

    expect(screen.getByText('Rahu kalaya · Saturday')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Set lagna' })).not.toBeOnTheScreen();
  });
});
