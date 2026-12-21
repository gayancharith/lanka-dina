import type { Nakath } from '@/data/nakath';
import { fromSriLankaTime } from '@/utils/sri-lanka-time';

export const WARNING_MINUTES = 15;
export const ONE_MINUTE = 60_000;
const ONE_DAY = 24 * 60 * ONE_MINUTE;

export type Announcement = {
  at: Date;
  kind: 'warning' | 'start';
  nakath: Nakath;
};

export function getStartTime(nakath: Nakath): Date {
  const [isoDate, clockTime] = nakath.startsAt.split('T');
  return fromSriLankaTime(isoDate, clockTime);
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

  const [firstDate] = timed[0].startsAt.split('T');
  const dayBeforeFirst = new Date(fromSriLankaTime(firstDate).getTime() - ONE_DAY);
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
