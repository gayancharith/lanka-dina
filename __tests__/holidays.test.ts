import {
  getDayOfMonth,
  getDotTypeByDay,
  getHolidaysByDate,
  getHolidaysFrom,
  getHolidaysInMonth,
  type HolidayType,
} from '@/data/holidays';
import { bundledDataFiles, type HolidayFile } from '@/data/data-files';
import { applyDataFile } from '@/db/apply-data-file';
import { parseIsoDate, toIsoDate } from '@/utils/calendar';

const holidayTypes: HolidayType[] = ['public', 'poya'];
const holidayFiles = bundledDataFiles.filter(
  (file): file is HolidayFile => file.dataset === 'holidays',
);
const bundledHolidays = holidayFiles.flatMap((file) => file.items);

describe('holiday data file', () => {
  it('has unique ids', () => {
    const ids = bundledHolidays.map((holiday) => holiday.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('uses real calendar dates in YYYY-MM-DD format', () => {
    for (const holiday of bundledHolidays) {
      expect(holiday.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(toIsoDate(parseIsoDate(holiday.date))).toBe(holiday.date);
    }
  });

  it('uses only known holiday types', () => {
    for (const holiday of bundledHolidays) {
      expect(holidayTypes).toContain(holiday.type);
    }
  });

  it('gives every holiday a name and at least one holiday kind', () => {
    for (const holiday of bundledHolidays) {
      expect(holiday.nameEn.trim()).not.toBe('');
      expect(holiday.isPublic || holiday.isBank || holiday.isMercantile).toBe(true);
    }
  });

  it('keeps every holiday in the year of its file', () => {
    for (const file of holidayFiles) {
      for (const holiday of file.items) expect(holiday.date.startsWith(`${file.year}-`)).toBe(true);
    }
  });

  it('cites the official source of every year', () => {
    for (const file of holidayFiles) {
      expect(file.source.en).toBe(`Central Bank of Sri Lanka · Bank holidays ${file.year}`);
      expect(file.sourceUrl).toMatch(/^https:\/\/www\.cbsl\.gov\.lk\//);
    }
  });
});

describe('getHolidaysInMonth', () => {
  it('returns only holidays in the given month', () => {
    const holidays = getHolidaysInMonth({ year: 2026, monthIndex: 10 }, 'en');
    expect(holidays.map((holiday) => holiday.date)).toEqual(['2026-11-08', '2026-11-24']);
  });

  it('returns an empty list for a month without holidays', () => {
    expect(getHolidaysInMonth({ year: 2029, monthIndex: 5 }, 'en')).toEqual([]);
  });
});

describe('getHolidaysFrom', () => {
  it('includes holidays on the start date and is sorted by date', () => {
    const dates = getHolidaysFrom('2026-11-24', 'en').map((holiday) => holiday.date);
    expect(dates[0]).toBe('2026-11-24');
    expect(dates).toEqual([...dates].sort());
    expect(dates).not.toContain('2026-11-08');
  });
});

describe('single holiday lookups', () => {
  it('finds every holiday on a date', () => {
    expect(getHolidaysByDate('2026-11-24', 'en').map((holiday) => holiday.name)).toEqual([
      'Ill Full Moon Poya Day',
    ]);
    expect(getHolidaysByDate('2026-05-01', 'en').map((holiday) => holiday.name)).toEqual([
      'Vesak Full Moon Poya Day',
      "May Day (International Workers' Day)",
    ]);
    expect(getHolidaysByDate('2026-11-25', 'en')).toEqual([]);
  });

  it('reads the day of month from the ISO date', () => {
    expect(getDayOfMonth(getHolidaysByDate('2026-11-08', 'en')[0])).toBe(8);
  });
});

describe('getDotTypeByDay', () => {
  it('shows the Poya color when a Poya shares its date with another holiday', () => {
    const dotTypes = getDotTypeByDay(getHolidaysInMonth({ year: 2026, monthIndex: 4 }, 'en'));
    expect(dotTypes.get(1)).toBe('poya');
    expect(dotTypes.get(2)).toBe('public');
  });

  it('does the same whichever holiday comes first', () => {
    const may = getHolidaysInMonth({ year: 2026, monthIndex: 4 }, 'en');
    expect(getDotTypeByDay([...may].reverse()).get(1)).toBe('poya');
  });
});

describe('holiday translations', () => {
  beforeAll(() => {
    applyDataFile({
      dataset: 'holidays',
      year: 2030,
      version: 1,
      source: { en: 'Holidays gazette 2030' },
      retrievedAt: '2029-11-01',
      items: [
        {
          id: '2030-deepawali',
          date: '2030-10-26',
          nameEn: 'Deepawali Festival Day',
          type: 'public',
          isPublic: true,
          isBank: true,
          isMercantile: false,
        },
      ],
    });
  });

  it('names every bundled holiday in Sinhala and Tamil', () => {
    for (const holiday of bundledHolidays) {
      expect(holiday.nameSi?.trim()).toBeTruthy();
      expect(holiday.nameTa?.trim()).toBeTruthy();
    }
  });

  it('uses the Sinhala and Tamil names when they exist', () => {
    expect(getHolidaysByDate('2026-11-24', 'si')[0].name).toBe('ඉල් පුර පසළොස්වක පෝය දිනය');
    expect(getHolidaysByDate('2026-11-24', 'ta')[0].name).toBe('இல் பூரணை தினம்');
  });

  it('falls back to English when a translation is missing', () => {
    expect(getHolidaysByDate('2030-10-26', 'si')[0].name).toBe('Deepawali Festival Day');
    expect(getHolidaysByDate('2026-11-24', 'fr')[0].name).toBe('Ill Full Moon Poya Day');
  });
});
