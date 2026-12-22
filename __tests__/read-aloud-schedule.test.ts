import type { Nakath } from '@/data/nakath';
import { getAnnouncementsAfter, isReadAloudWindow } from '@/read-aloud/read-aloud-schedule';
import { toSinhalaNumberWords } from '@/read-aloud/sinhala-number-words';
import { fromSriLankaTime, toSriLankaClock } from '@/utils/sri-lanka-time';
import { parseNakathTime } from '@/data/nakath-time';

const items: Nakath[] = [
  { id: 'moon', key: 'moon', name: 'New moon', starts: parseNakathTime('2027-04-09') },
  {
    id: 'hearth',
    key: 'hearth',
    name: 'Lighting the hearth',
    starts: parseNakathTime('2027-04-14T18:18'),
  },
  {
    id: 'punya',
    key: 'punya',
    name: 'Punya kalaya',
    starts: parseNakathTime('2027-04-14T09:05'),
    ends: parseNakathTime('2027-04-14T21:53'),
  },
  {
    id: 'planting',
    key: 'planting',
    name: 'Planting',
    starts: parseNakathTime('2027-04-22T11:38'),
  },
];

describe('isReadAloudWindow', () => {
  it('opens the day before the first timed nakath and closes at the last one', () => {
    expect(isReadAloudWindow(items, fromSriLankaTime('2027-04-12', '23:59'))).toBe(false);
    expect(isReadAloudWindow(items, fromSriLankaTime('2027-04-13', '00:00'))).toBe(true);
    expect(isReadAloudWindow(items, fromSriLankaTime('2027-04-22', '11:37'))).toBe(true);
    expect(isReadAloudWindow(items, fromSriLankaTime('2027-04-22', '11:38'))).toBe(false);
  });

  it('stays closed for a year without timed nakath', () => {
    expect(isReadAloudWindow([items[0]], fromSriLankaTime('2027-04-09', '00:00'))).toBe(false);
  });
});

describe('getAnnouncementsAfter', () => {
  it('warns 15 minutes before and at the start of each timed nakath, skipping date-only rows', () => {
    const announcements = getAnnouncementsAfter(items, fromSriLankaTime('2027-04-14', '18:05'));

    expect(
      announcements.map(({ at, kind, nakath }) => [toSriLankaClock(at).clockTime, kind, nakath.id]),
    ).toEqual([
      ['18:18', 'start', 'hearth'],
      ['11:23', 'warning', 'planting'],
      ['11:38', 'start', 'planting'],
    ]);
  });
});

describe('toSinhalaNumberWords', () => {
  it('writes clock numbers as Sinhala words', () => {
    expect([4, 7, 12, 15, 18, 20, 29, 38, 53].map(toSinhalaNumberWords)).toEqual([
      'හතර',
      'හත',
      'දොළහ',
      'පහළොව',
      'දහඅට',
      'විස්ස',
      'විසිනවය',
      'තිස්අට',
      'පනස්තුන',
    ]);
  });
});
