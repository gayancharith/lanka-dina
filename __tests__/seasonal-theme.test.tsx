import { renderHook, waitFor } from '@testing-library/react-native';
import Storage from 'expo-sqlite/kv-store';
import type { ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';

import { getSeasonalEffect, pickSeasonalEffect } from '@/seasonal/seasonal-theme';
import type { ThemeRule } from '@/seasonal/theme-rules';
import { useSeasonalEffect } from '@/seasonal/use-seasonal-effect';
import { SettingsProvider } from '@/settings/settings-context';
import { saveSettings, loadSettings } from '@/settings/settings-storage';

const day = (year: number, month: number, date: number) => new Date(year, month - 1, date);

describe('getSeasonalEffect, from the bundled holidays and themes', () => {
  it.each([
    ['snow all December', day(2026, 12, 1), 'snow'],
    ['snow on the last day of December', day(2026, 12, 31), 'snow'],
    ['nothing in early January', day(2027, 1, 1), null],
    ['lanterns 3 days before Vesak Poya 2027', day(2027, 5, 16), 'lanterns'],
    ['lanterns 3 days after Vesak Poya 2027', day(2027, 5, 22), 'lanterns'],
    ['nothing 4 days before Vesak Poya 2027', day(2027, 5, 15), null],
    ['nothing 4 days after Vesak Poya 2027', day(2027, 5, 23), null],
    ['lanterns around Vesak Poya 2026, on its own date', day(2026, 4, 28), 'lanterns'],
  ])('%s', (_, date, effect) => {
    expect(getSeasonalEffect(date)).toBe(effect);
  });
});

describe('pickSeasonalEffect', () => {
  const holidays = [{ id: '2030-deepavali-festival-day', date: '2030-12-02' }];
  const snow: ThemeRule = { id: 'snow', effect: 'snow', from: '12-01', to: '12-31' };
  const lamps: ThemeRule = {
    id: 'lamps',
    effect: 'lanterns',
    holiday: 'deepavali-festival-day',
    daysBefore: 1,
    daysAfter: 1,
  };

  it('lets a holiday theme win over a date range theme, whatever the file order', () => {
    expect(pickSeasonalEffect([snow, lamps], holidays, day(2030, 12, 3))).toBe('lanterns');
    expect(pickSeasonalEffect([snow, lamps], holidays, day(2030, 12, 4))).toBe('snow');
  });

  it('skips effects this version of the app does not know', () => {
    const rain: ThemeRule = { ...lamps, id: 'rain', effect: 'monsoon-rain' };
    expect(pickSeasonalEffect([rain, snow], holidays, day(2030, 12, 2))).toBe('snow');
  });

  it('shows nothing when the holiday is missing from the data', () => {
    expect(pickSeasonalEffect([lamps], [], day(2030, 12, 2))).toBeNull();
  });

  it('reaches across the new year', () => {
    const newYear = [{ id: '2031-new-year-day', date: '2031-01-01' }];
    const rule: ThemeRule = { ...lamps, holiday: 'new-year-day', daysBefore: 3 };
    expect(pickSeasonalEffect([rule], newYear, day(2030, 12, 29))).toBe('lanterns');
  });

  it('supports a date range that wraps around the end of the year', () => {
    const winter: ThemeRule = { id: 'winter', effect: 'snow', from: '12-20', to: '01-05' };
    expect(pickSeasonalEffect([winter], [], day(2031, 1, 3))).toBe('snow');
    expect(pickSeasonalEffect([winter], [], day(2031, 1, 6))).toBeNull();
  });
});

describe('useSeasonalEffect', () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <SettingsProvider>{children}</SettingsProvider>
  );
  const reduceMotion = (enabled: boolean) =>
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(enabled);

  beforeEach(() => {
    (Storage as unknown as { clear: () => void }).clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('moves when Reduce motion is off', async () => {
    reduceMotion(false);
    const { result } = await renderHook(() => useSeasonalEffect(day(2027, 5, 19)), { wrapper });

    await waitFor(() => expect(result.current).toEqual({ effect: 'lanterns', moving: true }));
  });

  it('keeps the lanterns still and hides the snow when Reduce motion is on', async () => {
    reduceMotion(true);
    const lanterns = await renderHook(() => useSeasonalEffect(day(2027, 5, 19)), { wrapper });
    const snow = await renderHook(() => useSeasonalEffect(day(2026, 12, 10)), { wrapper });

    await waitFor(() =>
      expect(lanterns.result.current).toEqual({ effect: 'lanterns', moving: false }),
    );
    expect(snow.result.current).toBeNull();
  });

  it('shows nothing when seasonal effects are turned off in Settings', async () => {
    reduceMotion(false);
    saveSettings({ ...loadSettings(), seasonalEffects: false });
    const { result } = await renderHook(() => useSeasonalEffect(day(2026, 12, 10)), { wrapper });

    expect(result.current).toBeNull();
  });
});
