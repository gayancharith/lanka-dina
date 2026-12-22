import { and, asc, eq, max } from 'drizzle-orm';

import type { Lagna } from '@/constants/lagnas';
import { getDataSource, type DataSource } from '@/data/data-sources';
import { pickTranslation } from '@/data/translations';
import { db } from '@/db/client';
import { ayaWaya, dataSources, nakath as nakathTable, type NakathRow } from '@/db/schema';
import { parseNakathTime, type NakathTime } from '@/data/nakath-time';

export type Nakath = {
  id: string;
  key: string;
  name: string;
  starts: NakathTime;
  ends?: NakathTime;
  direction?: string;
  color?: string;
  notes?: string;
};

export type AvuruduNakath = {
  year: number;
  items: Nakath[];
  countdownKey?: string;
  source?: DataSource;
};

export function getLatestAvuruduYear(): number | null {
  const [{ latestYear }] = db
    .select({ latestYear: max(nakathTable.year) })
    .from(nakathTable)
    .all();
  return latestYear;
}

export function getLatestAvurudu(language: string): AvuruduNakath | null {
  const latestYear = getLatestAvuruduYear();
  return latestYear === null ? null : getAvurudu(latestYear, language);
}

function getAvurudu(year: number, language: string): AvuruduNakath {
  const items = db
    .select()
    .from(nakathTable)
    .where(eq(nakathTable.year, year))
    .orderBy(asc(nakathTable.sortOrder))
    .all()
    .map((row) => toNakath(row, language));
  const countdownKey = db
    .select({ countdownKey: dataSources.countdownKey })
    .from(dataSources)
    .where(and(eq(dataSources.dataset, 'nakath'), eq(dataSources.year, year)))
    .get()?.countdownKey;
  const source = getDataSource('nakath', year, language);
  return {
    year,
    items,
    ...(countdownKey ? { countdownKey } : {}),
    ...(source ? { source } : {}),
  };
}

export function getCountdownNakath(
  { items, countdownKey }: AvuruduNakath,
  today: Date,
): Nakath | null {
  const named = items.find((nakath) => nakath.key === countdownKey);
  if (named) return named;
  const upcoming = items
    .filter((nakath) => nakath.starts.daysUntil(today) >= 0)
    .sort((first, second) => first.starts.compare(second.starts));
  return upcoming[0] ?? null;
}

function toNakath(row: NakathRow, language: string): Nakath {
  const notes = pickTranslation(language, { en: row.notesEn, si: row.notesSi, ta: row.notesTa });
  return {
    id: row.id,
    key: row.key,
    name: pickTranslation(language, { en: row.nameEn, si: row.nameSi, ta: row.nameTa }),
    starts: parseNakathTime(row.startsAt),
    ...(row.endsAt ? { ends: parseNakathTime(row.endsAt) } : {}),
    ...(row.direction ? { direction: row.direction } : {}),
    ...(row.color ? { color: row.color } : {}),
    ...(notes ? { notes } : {}),
  };
}

export function getLitFromStart(year: number, litFromKey: string): NakathTime | undefined {
  const avurudu = getAvurudu(year, 'en');
  const startOf = (key: string | undefined) =>
    avurudu.items.find((nakath) => nakath.key === key)?.starts;
  return startOf(litFromKey) ?? startOf(avurudu.countdownKey);
}

export function hasAyaWaya(year: number): boolean {
  return db.select().from(ayaWaya).where(eq(ayaWaya.year, year)).get() !== undefined;
}

export function getAyaWaya(year: number, lagna: Lagna): { aya: number; waya: number } | null {
  const row = db
    .select()
    .from(ayaWaya)
    .where(and(eq(ayaWaya.year, year), eq(ayaWaya.lagna, lagna)))
    .get();
  return row ? { aya: row.aya, waya: row.waya } : null;
}
