import type { TFunction } from 'i18next';

import type { Nakath } from '@/data/nakath';
import type en from '@/locales/en.json';
import { toSinhalaNumberWords } from '@/read-aloud/sinhala-number-words';
import { splitDateTime } from '@/utils/nakath-time';

type Direction = keyof typeof en.directions;
type NakathColor = keyof typeof en.nakathColors;
type DayPeriod = keyof typeof en.readAloud.dayPeriods;

function getDayPeriod(hours: number): DayPeriod {
  if (hours >= 4 && hours < 12) return 'morning';
  if (hours >= 12 && hours < 16) return 'afternoon';
  if (hours >= 16 && hours < 19) return 'evening';
  return 'night';
}

export function createNakathSpeech(t: TFunction, locale: string) {
  function time(nakath: Nakath): string {
    const clockTime = splitDateTime(nakath.startsAt).clockTime ?? '00:00';
    const [hours, minutes] = clockTime.split(':').map(Number);
    const inWords = locale === 'si';
    const hour = hours % 12 || 12;
    const values = {
      period: t(`readAloud.dayPeriods.${getDayPeriod(hours)}`),
      hour: inWords ? toSinhalaNumberWords(hour) : String(hour),
      minute: inWords ? toSinhalaNumberWords(minutes) : String(minutes).padStart(2, '0'),
    };
    return minutes === 0
      ? t('readAloud.spokenTimeOnTheHour', values)
      : t('readAloud.spokenTime', values);
  }

  function date(nakath: Nakath): string {
    return new Intl.DateTimeFormat(locale, {
      month: 'long',
      day: 'numeric',
    }).format(splitDateTime(nakath.startsAt).date);
  }

  function sentences(parts: (string | false | undefined)[]): string {
    return parts
      .filter((part): part is string => Boolean(part))
      .map((part) => (/[.!?]$/.test(part) ? part : `${part}.`))
      .join(' ');
  }

  function directionAndColor(nakath: Nakath): (string | false | undefined)[] {
    return [
      nakath.direction &&
        t('nakath.face', {
          direction: t(`directions.${nakath.direction as Direction}`),
        }),
      nakath.color &&
        t('nakath.wear', {
          color: t(`nakathColors.${nakath.color as NakathColor}`),
        }),
    ];
  }

  return {
    nextUp: (nakath: Nakath) =>
      t('readAloud.next', {
        name: nakath.name,
        date: date(nakath),
        time: time(nakath),
      }),
    warning: (nakath: Nakath, minutes: number) =>
      sentences([
        t('readAloud.inMinutes', {
          count: minutes,
          name: nakath.name,
          time: time(nakath),
        }),
        ...directionAndColor(nakath),
        nakath.notes,
      ]),
    start: (nakath: Nakath) =>
      sentences([t('readAloud.itsTime', { name: nakath.name }), ...directionAndColor(nakath)]),
    finished: () => t('readAloud.finished'),
  };
}
