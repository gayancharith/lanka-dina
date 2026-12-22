import { lagnas } from '@/constants/lagnas';
import { getAyaWaya, getLatestAvurudu } from '@/data/nakath';
import { getNakathReminderIds, saveNakathReminder } from '@/data/reminders';
import { bundledDataFiles, type NakathFile } from '@/data/data-files';

const bundledNakath = bundledDataFiles.filter(
  (file): file is NakathFile => file.dataset === 'nakath',
);
const bundledAvurudu = bundledNakath.flatMap((file) => file.items);

describe('nakath data file', () => {
  it('names a countdown nakath that exists in the same file', () => {
    for (const file of bundledNakath) {
      expect(file.items.map((nakath) => nakath.key)).toContain(file.countdownKey);
    }
  });

  it('starts every nakath id with its year, after sample- for sample data', () => {
    for (const file of bundledNakath) {
      for (const nakath of file.items)
        expect(nakath.id).toMatch(new RegExp(`^(sample-)?${file.year}-`));
    }
  });

  it('uses unique ids and sort orders', () => {
    const ids = bundledAvurudu.map((nakath) => nakath.id);
    const sortOrders = bundledAvurudu.map((nakath) => nakath.sortOrder);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(sortOrders).size).toBe(sortOrders.length);
  });

  it('uses dates, or dates with times, in ISO format', () => {
    for (const { startsAt, endsAt } of bundledAvurudu) {
      expect(startsAt).toMatch(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/);
      if (endsAt) expect(endsAt > startsAt).toBe(true);
    }
  });
});

describe('getLatestAvurudu', () => {
  it('returns the latest year in timeline order', () => {
    const avurudu = getLatestAvurudu('en');
    expect(avurudu?.year).toBe(2027);
    expect(avurudu?.items.map((nakath) => nakath.name).slice(0, 3)).toEqual([
      'New moon sighting (lunar year)',
      'Bath for the old year',
      'Dawn of the New Year',
    ]);
  });

  it('uses the Sinhala names from the sheet and English when a translation is missing', () => {
    expect(getLatestAvurudu('si')?.items[2].name).toBe('අලුත් අවුරුදු උදාව');
    expect(getLatestAvurudu('ta')?.items[2].name).toBe('Dawn of the New Year');
  });
});

describe('getAyaWaya', () => {
  it('has no figures for 2027 until a sourced table is published', () => {
    for (const lagna of lagnas) expect(getAyaWaya(2027, lagna)).toBeNull();
  });

  it('returns null for a year without data', () => {
    expect(getAyaWaya(2030, 'simha')).toBeNull();
  });
});

describe('nakath reminders', () => {
  it('turns a reminder on once and off again', () => {
    const dawn = getLatestAvurudu('en')!.items[2];

    saveNakathReminder(dawn, true);
    saveNakathReminder(dawn, true);
    expect([...getNakathReminderIds()]).toEqual([dawn.id]);

    saveNakathReminder(dawn, false);
    expect(getNakathReminderIds().size).toBe(0);
  });
});
