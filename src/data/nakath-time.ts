import { getDaysBetween, parseIsoDate } from '@/utils/calendar';
import { fromSriLankaTime } from '@/utils/sri-lanka-time';

export type ClockReading = { date: Date; clockTime?: string };

export type NakathTime = {
  readonly isTimed: boolean;
  moment(): Date;
  sriLankaDayStart(): Date;
  phoneClock(): ClockReading;
  sriLankaClock(): ClockReading;
  daysUntil(today: Date): number;
  compare(other: NakathTime): number;
};

export function parseNakathTime(sriLankaDateTime: string): NakathTime {
  const [sriLankaDate, sriLankaClockTime] = sriLankaDateTime.split('T');

  function moment(): Date {
    return sriLankaClockTime
      ? fromSriLankaTime(sriLankaDate, sriLankaClockTime)
      : parseIsoDate(sriLankaDate);
  }

  function phoneClock(): ClockReading {
    if (!sriLankaClockTime) return { date: parseIsoDate(sriLankaDate) };
    const onPhone = moment();
    const hours = String(onPhone.getHours()).padStart(2, '0');
    const minutes = String(onPhone.getMinutes()).padStart(2, '0');
    return {
      date: new Date(onPhone.getFullYear(), onPhone.getMonth(), onPhone.getDate()),
      clockTime: `${hours}:${minutes}`,
    };
  }

  return {
    isTimed: sriLankaClockTime !== undefined,
    moment,
    sriLankaDayStart: () => fromSriLankaTime(sriLankaDate),
    phoneClock,
    sriLankaClock: () => ({
      date: parseIsoDate(sriLankaDate),
      ...(sriLankaClockTime ? { clockTime: sriLankaClockTime } : {}),
    }),
    daysUntil: (today) => getDaysBetween(today, phoneClock().date),
    compare: (other) => {
      const theirs = other.sriLankaClock();
      return (
        parseIsoDate(sriLankaDate).getTime() - theirs.date.getTime() ||
        (sriLankaClockTime ?? '').localeCompare(theirs.clockTime ?? '')
      );
    },
  };
}
