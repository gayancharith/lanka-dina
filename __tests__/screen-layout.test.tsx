import { Slot } from 'expo-router';
import Storage from 'expo-sqlite/kv-store';
import { renderRouter, screen } from 'expo-router/testing-library';
import { act, userEvent } from '@testing-library/react-native';
import { Dimensions } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { prepareAds, resetAdsForTests } from '@/ads/ads';
import { loadSettings, saveSettings } from '@/settings/settings-storage';

const APP_DIRECTORY = {
  appDir: 'src/app',
  overrides: { '(tabs)/_layout': () => <Slot /> },
};

const PHONE = { width: 390, height: 844, scale: 3, fontScale: 1 };
const IPAD_PORTRAIT = { width: 820, height: 1180, scale: 2, fontScale: 1 };
const IPAD_LANDSCAPE = { width: 1180, height: 820, scale: 2, fontScale: 1 };
const DEFAULT_WINDOW = Dimensions.get('window');
const DEFAULT_SCREEN = Dimensions.get('screen');

function setWindow(size: { width: number; height: number; scale: number; fontScale: number }) {
  Dimensions.set({ window: size, screen: size });
}

type LayoutNode = {
  props: { className?: unknown };
  parent: LayoutNode | null;
};

function classNamesAbove(element: LayoutNode): string[] {
  const names: string[] = [];
  let current: LayoutNode | null = element;
  while (current) {
    if (typeof current.props.className === 'string') names.push(current.props.className);
    current = current.parent;
  }
  return names;
}

function isInCenteredColumn(element: LayoutNode) {
  return classNamesAbove(element).some(
    (className) => className.includes('max-w-column') && className.includes('self-center'),
  );
}

beforeEach(() => {
  resetAdsForTests();
  (Storage as unknown as { clear: () => void }).clear();
  saveSettings({ ...loadSettings(), languageChosen: true });
  jest.useFakeTimers({ now: new Date(2026, 10, 7, 9, 0), doNotFake: ['nextTick', 'setImmediate'] });
});

afterEach(() => {
  Dimensions.set({ window: DEFAULT_WINDOW, screen: DEFAULT_SCREEN });
  jest.useRealTimers();
});

describe.each([
  ['a phone', PHONE],
  ['iPad portrait', IPAD_PORTRAIT],
  ['iPad landscape', IPAD_LANDSCAPE],
])('centered phone layout on %s', (_, size) => {
  beforeEach(() => {
    setWindow(size);
  });

  it.each([
    ['/', 'This month'],
    ['/upcoming', 'Upcoming'],
    ['/nakath', 'Nakath'],
    ['/reminders', 'Reminders'],
    ['/settings', 'Settings'],
    ['/day/2026-11-24', 'Tuesday'],
    ['/reminder/new?date=2026-11-24', 'New reminder'],
    ['/nakath-share', 'Share nakath'],
    ['/lagna', 'Your lagna'],
  ])('keeps %s in the shared centered column', async (url, heading) => {
    await renderRouter(APP_DIRECTORY, { initialUrl: url });

    const title = screen.getByText(heading);
    expect(title).toBeOnTheScreen();
    expect(isInCenteredColumn(title)).toBe(true);
  });

  it('keeps the ad banner footer in the same centered column', async () => {
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });
    await act(async () => {
      await prepareAds();
    });

    const banner = screen.getByLabelText('Advertisement');
    expect(banner).toBeOnTheScreen();
    expect(isInCenteredColumn(banner)).toBe(true);
  });

  it('keeps the language picker in the shared centered column', async () => {
    (Storage as unknown as { clear: () => void }).clear();
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });

    const title = screen.getByText('Choose your language');
    expect(title).toBeOnTheScreen();
    expect(isInCenteredColumn(title)).toBe(true);
  });
});

describe('nakath share image', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    ['a phone', PHONE],
    ['iPad portrait', IPAD_PORTRAIT],
    ['iPad landscape', IPAD_LANDSCAPE],
  ])('captures the preview card on %s', async (_, size) => {
    setWindow(size);
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/nakath-share' });

    const preview = screen.getByText('Shared from Lankadina');
    expect(isInCenteredColumn(preview)).toBe(true);

    await user.press(screen.getByRole('button', { name: 'Share image' }));

    expect(captureRef).toHaveBeenCalledWith(expect.anything(), {
      format: 'png',
      result: 'tmpfile',
    });
  });
});
