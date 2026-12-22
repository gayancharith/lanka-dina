import { renderHook, waitFor } from '@testing-library/react-native';
import Storage from 'expo-sqlite/kv-store';
import type { ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';
import { applyDataFile } from '@/db/apply-data-file';

import { getSeasonalEffect, getSeasonalTheme, pickSeasonalEffect } from '@/seasonal/seasonal-theme';
import type { ThemeRule } from '@/seasonal/theme-rules';
import { useSeasonalEffect } from '@/seasonal/use-seasonal-effect';
import { SettingsProvider } from '@/settings/settings-context';
import { saveSettings, loadSettings } from '@/settings/settings-storage';
import { fromSriLankaTime } from '@/utils/sri-lanka-time';

const day = (year: number, month: number, date: number) => new Date(year, month - 1, date);

describe('getSeasonalEffect, from the bundled holidays and themes', () => {
  it.each([
    ['snow all December', day(2026, 12, 1), 'snow'],
    ['snow on the last day of December', day(2026, 12, 31), 'snow'],
    ['nothing in early January', day(2027, 1, 1), null],
    [
      'the Hajj crescent on May 16, 2027, a day before Eid and 3 before Vesak',
      day(2027, 5, 16),
      'crescent',
    ],
    ['lanterns 3 days after Vesak Poya 2026', day(2026, 5, 4), 'lanterns'],
    ['lanterns 3 days after Vesak Poya 2027', day(2027, 5, 22), 'lanterns'],
    ['nothing 4 days before Vesak Poya 2027', day(2027, 5, 15), null],
    ['nothing 4 days after Vesak Poya 2027', day(2027, 5, 23), null],
    ['lanterns around Vesak Poya 2026, on its own date', day(2026, 4, 28), 'lanterns'],
    ['the Hajj crescent on Eid al-Adha, closer than Vesak Poya', day(2027, 5, 17), 'crescent'],
    [
      'Vesak again when both holidays are a day away, as it comes first',
      day(2027, 5, 18),
      'lanterns',
    ],
    ['the Thai Pongal sun', day(2027, 1, 15), 'sun-rays'],
    ['the Avurudu table from April 1', day(2027, 4, 1), 'avurudu-table'],
    ['the Avurudu table until 3 days after the New Year', day(2027, 4, 17), 'avurudu-table'],
    ['nothing on April 18', day(2027, 4, 18), null],
    ['nothing on March 31', day(2027, 3, 31), null],
    [
      'the Poya moon over the Avurudu table on Bak Poya, April 1, 2026',
      day(2026, 4, 1),
      'full-moon',
    ],
    ['Poson lotus petals', day(2027, 6, 17), 'lotus-petals'],
    ['Esala torches', day(2027, 7, 20), 'torches'],
    ['the Ramazan crescent under the 2026 spelling id-ul-fitre', day(2026, 3, 22), 'crescent'],
    ['the Ramazan crescent under the 2027 spelling eid-ul-fitr', day(2027, 3, 10), 'crescent'],
    ['the Milad-un-Nabi crescent', day(2027, 8, 15), 'crescent'],
    ['Deepavali lamps', day(2027, 10, 30), 'oil-lamps'],
    ['Sivarathri lamps', day(2027, 3, 6), 'oil-lamps'],
    ['Independence Day bunting', day(2027, 2, 4), 'bunting'],
    ['the full moon on any other Poya day', day(2027, 2, 20), 'full-moon'],
    ['the Poya moon over December snow on Unduwap Poya', day(2026, 12, 23), 'full-moon'],
    ['snow again on Christmas Day', day(2026, 12, 25), 'snow'],
    ['nothing on Good Friday', day(2027, 3, 26), null],
  ])('%s', (_, date, effect) => {
    expect(getSeasonalEffect(date)).toBe(effect);
  });
});

describe('the Avurudu milk pot', () => {
  const at = (year: number, month: number, date: number, hours: number, minutes: number) =>
    fromSriLankaTime(
      `${year}-${String(month).padStart(2, '0')}-${String(date).padStart(2, '0')}`,
      `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
    );

  it('stays calm until the hearth-lighting nakath, then boils over for the rest of the window', () => {
    expect(getSeasonalTheme(at(2027, 4, 5, 10, 0))?.lit).toBe(false);
    expect(getSeasonalTheme(at(2027, 4, 14, 18, 17))?.lit).toBe(false);
    expect(getSeasonalTheme(at(2027, 4, 14, 18, 18))?.lit).toBe(true);
    expect(getSeasonalTheme(at(2027, 4, 17, 9, 0))?.lit).toBe(true);
  });

  it("boils over from New Year day on the phone's own date in a year without nakath data", () => {
    expect(getSeasonalTheme(new Date(2026, 3, 13, 23, 59))?.lit).toBe(false);
    expect(getSeasonalTheme(new Date(2026, 3, 14, 0, 0))?.lit).toBe(true);
  });

  it('boils over at the countdown nakath in a year whose data has no hearth-lighting nakath', () => {
    applyDataFile({
      dataset: 'nakath',
      year: 2026,
      version: 1,
      source: { en: 'Ministry of Buddhasasana, Religious and Cultural Affairs' },
      retrievedAt: '2026-03-17',
      countdownKey: 'dawn',
      items: [
        {
          id: '2026-dawn',
          key: 'dawn',
          sortOrder: 1,
          nameEn: 'Dawn',
          startsAt: '2026-04-14T09:32',
        },
      ],
    });

    expect(getSeasonalTheme(at(2026, 4, 14, 9, 31))?.lit).toBe(false);
    expect(getSeasonalTheme(at(2026, 4, 14, 9, 32))?.lit).toBe(true);
  });
});

describe('pickSeasonalEffect', () => {
  const holidays = [{ id: '2030-deepavali-festival-day', date: '2030-12-02', type: 'public' }];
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

  it('lets the holiday closest to the date win, then file order', () => {
    const vesak = { id: '2030-vesak-full-moon-poya-day', date: '2030-05-10', type: 'poya' };
    const eid = { id: '2030-eid-ul-allha', date: '2030-05-12', type: 'public' };
    const lanterns: ThemeRule = {
      id: 'lanterns',
      effect: 'lanterns',
      holiday: 'vesak-full-moon-poya-day',
      daysBefore: 3,
      daysAfter: 3,
    };
    const crescent: ThemeRule = {
      id: 'crescent',
      effect: 'crescent',
      holiday: ['id-ul-allah', 'eid-ul-allha'],
      daysBefore: 1,
      daysAfter: 1,
    };
    const rules = [lanterns, crescent];

    expect(pickSeasonalEffect(rules, [vesak, eid], day(2030, 5, 12))).toBe('crescent');
    expect(pickSeasonalEffect(rules, [vesak, eid], day(2030, 5, 11))).toBe('lanterns');
  });

  it('matches any Poya day by holiday type', () => {
    const moon: ThemeRule = {
      id: 'moon',
      effect: 'full-moon',
      holidayType: 'poya',
      daysBefore: 0,
      daysAfter: 0,
    };
    const poya = [{ id: '2030-ill-full-moon-poya-day', date: '2030-11-09', type: 'poya' }];
    expect(pickSeasonalEffect([moon], poya, day(2030, 11, 9))).toBe('full-moon');
    expect(pickSeasonalEffect([moon], holidays, day(2030, 12, 2))).toBeNull();
  });

  it('shows nothing when the holiday is missing from the data', () => {
    expect(pickSeasonalEffect([lamps], [], day(2030, 12, 2))).toBeNull();
  });

  it('reaches across the new year', () => {
    const newYear = [{ id: '2031-new-year-day', date: '2031-01-01', type: 'public' }];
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

    await waitFor(() =>
      expect(result.current).toEqual({ effect: 'lanterns', moving: true, lit: true }),
    );
  });

  it('keeps the lanterns still and hides the snow when Reduce motion is on', async () => {
    reduceMotion(true);
    const lanterns = await renderHook(() => useSeasonalEffect(day(2027, 5, 19)), { wrapper });
    const snow = await renderHook(() => useSeasonalEffect(day(2026, 12, 10)), { wrapper });

    await waitFor(() =>
      expect(lanterns.result.current).toEqual({ effect: 'lanterns', moving: false, lit: true }),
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
