import type { Nakath } from '@/data/nakath';

export const WARNING_MINUTES = 15;
export const ONE_MINUTE = 60_000;

export type Announcement = {
  at: Date;
  kind: 'warning' | 'start';
  nakath: Nakath;
};

export function getStartTime(nakath: Nakath): Date {
  const [isoDate, clockTime] = nakath.startsAt.split('T');
  const [year, month, day] = isoDate.split('-').map(Number);
  const [hours, minutes] = clockTime.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

function getTimedNakath(items: Nakath[]): Nakath[] {
  return items
    .filter((nakath) => nakath.startsAt.includes('T'))
    .sort((first, second) => first.startsAt.localeCompare(second.startsAt));
}

export function getNextNakath(items: Nakath[], now: Date): Nakath | undefined {
  return getTimedNakath(items).find((nakath) => getStartTime(nakath) > now);
}

export function isReadAloudWindow(items: Nakath[], now: Date): boolean {
  const timed = getTimedNakath(items);
  if (timed.length === 0) return false;

  const firstStart = getStartTime(timed[0]);
  const dayBeforeFirst = new Date(
    firstStart.getFullYear(),
    firstStart.getMonth(),
    firstStart.getDate() - 1,
  );
  return now >= dayBeforeFirst && now < getStartTime(timed[timed.length - 1]);
}

export function getAnnouncementsAfter(items: Nakath[], now: Date): Announcement[] {
  return getTimedNakath(items)
    .flatMap((nakath): Announcement[] => {
      const start = getStartTime(nakath);
      const warning = new Date(start.getTime() - WARNING_MINUTES * ONE_MINUTE);
      return [
        { at: warning, kind: 'warning', nakath },
        { at: start, kind: 'start', nakath },
      ];
    })
    .filter((announcement) => announcement.at > now)
    .sort(
      (first, second) =>
        first.at.getTime() - second.at.getTime() ||
        Number(first.kind === 'warning') - Number(second.kind === 'warning'),
    );
}
