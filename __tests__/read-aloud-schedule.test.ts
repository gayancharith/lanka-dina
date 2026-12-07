import type { Nakath } from '@/data/nakath';
import { getAnnouncementsAfter, isReadAloudWindow } from '@/read-aloud/read-aloud-schedule';
import { toSinhalaNumberWords } from '@/read-aloud/sinhala-number-words';

const items: Nakath[] = [
  { id: 'moon', key: 'moon', name: 'New moon', startsAt: '2027-04-09' },
  {
    id: 'hearth',
    key: 'hearth',
    name: 'Lighting the hearth',
    startsAt: '2027-04-14T18:18',
  },
  {
    id: 'punya',
    key: 'punya',
    name: 'Punya kalaya',
    startsAt: '2027-04-14T09:05',
    endsAt: '2027-04-14T21:53',
  },
  {
    id: 'planting',
    key: 'planting',
    name: 'Planting',
    startsAt: '2027-04-22T11:38',
  },
];

describe('isReadAloudWindow', () => {
  it('opens the day before the first timed nakath and closes at the last one', () => {
    expect(isReadAloudWindow(items, new Date(2027, 3, 12, 23, 59))).toBe(false);
    expect(isReadAloudWindow(items, new Date(2027, 3, 13, 0, 0))).toBe(true);
    expect(isReadAloudWindow(items, new Date(2027, 3, 22, 11, 37))).toBe(true);
    expect(isReadAloudWindow(items, new Date(2027, 3, 22, 11, 38))).toBe(false);
  });

  it('stays closed for a year without timed nakath', () => {
    expect(isReadAloudWindow([items[0]], new Date(2027, 3, 9))).toBe(false);
  });
});

describe('getAnnouncementsAfter', () => {
  it('warns 15 minutes before and at the start of each timed nakath, skipping date-only rows', () => {
    const announcements = getAnnouncementsAfter(items, new Date(2027, 3, 14, 18, 5));

    expect(
      announcements.map(({ at, kind, nakath }) => [at.toTimeString().slice(0, 5), kind, nakath.id]),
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
