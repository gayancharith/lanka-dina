import { z } from 'zod';

import { lagnas } from '@/constants/lagnas';
import { DATASETS, type DataFile } from '@/data/data-files';
import { MAX_DAYS_AROUND_HOLIDAY } from '@/seasonal/theme-rules';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const isoDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/);
const translatedText = z.object({
  en: z.string().min(1),
  si: z.string().optional(),
  ta: z.string().optional(),
});
const optionalText = z.string().nullish();
const planet = z.enum(['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']);

const header = {
  version: z.number().int().positive(),
  source: translatedText,
  sourceUrl: z.url().optional(),
  retrievedAt: isoDate,
};

const holidayFile = z.object({
  ...header,
  dataset: z.literal('holidays'),
  year: z.number().int(),
  items: z.array(
    z.object({
      id: z.string().min(1),
      date: isoDate,
      nameEn: z.string().min(1),
      nameSi: optionalText,
      nameTa: optionalText,
      type: z.enum(['poya', 'public']),
      isPublic: z.boolean(),
      isBank: z.boolean(),
      isMercantile: z.boolean(),
      aboutEn: optionalText,
      aboutSi: optionalText,
      aboutTa: optionalText,
    }),
  ),
});

const nakathFile = z.object({
  ...header,
  dataset: z.literal('nakath'),
  year: z.number().int(),
  countdownKey: z.string().optional(),
  items: z.array(
    z.object({
      id: z.string().min(1),
      key: z.string().min(1),
      sortOrder: z.number().int(),
      nameEn: z.string().min(1),
      nameSi: optionalText,
      nameTa: optionalText,
      startsAt: isoDateTime,
      endsAt: isoDateTime.nullish(),
      direction: optionalText,
      color: optionalText,
      notesEn: optionalText,
      notesSi: optionalText,
      notesTa: optionalText,
    }),
  ),
});

const weekdays = <Item extends z.ZodType>(item: Item) => z.array(item).length(7);

const traditionalFile = z.object({
  ...header,
  dataset: z.literal('traditional'),
  location: z.object({
    name: translatedText,
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  }),
  rahuKalayaParts: weekdays(z.number().int().min(1).max(8)),
  dayRulers: weekdays(planet),
  horawaOrder: weekdays(planet),
  maru: weekdays(z.string().nullable()),
});

const ayaWayaFile = z.object({
  ...header,
  dataset: z.literal('aya-waya'),
  year: z.number().int(),
  items: z
    .array(
      z.object({
        lagna: z.enum(lagnas),
        aya: z.number().int().nonnegative(),
        waya: z.number().int().nonnegative(),
      }),
    )
    .length(lagnas.length)
    .refine((items) => new Set(items.map((item) => item.lagna)).size === lagnas.length, {
      message: 'Each lagna must appear once',
    }),
});

const monthDay = z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
const daysAround = z.number().int().min(0).max(MAX_DAYS_AROUND_HOLIDAY);
const themeRuleBase = { id: z.string().min(1), effect: z.string().min(1) };

const holidayKey = z.string().regex(/^[a-z0-9-]+$/);

const themesFile = z.object({
  ...header,
  dataset: z.literal('themes'),
  items: z.array(
    z.union([
      z.object({
        ...themeRuleBase,
        holiday: z.union([holidayKey, z.array(holidayKey).min(1)]),
        litFromNakath: holidayKey.optional(),
        daysBefore: daysAround,
        daysAfter: daysAround,
      }),
      z.object({
        ...themeRuleBase,
        holidayType: z.literal('poya'),
        daysBefore: daysAround,
        daysAfter: daysAround,
      }),
      z.object({ ...themeRuleBase, from: monthDay, to: monthDay }),
    ]),
  ),
});

const dataFile: z.ZodType<DataFile> = z.discriminatedUnion('dataset', [
  holidayFile,
  nakathFile,
  traditionalFile,
  ayaWayaFile,
  themesFile,
]);

const manifestEntry = z.object({
  path: z.string().regex(/^[a-z0-9-]+\.json$/),
  dataset: z.string(),
  year: z.number().int(),
  version: z.number().int().positive(),
});

const manifest = z.object({ files: z.array(manifestEntry) });

export type ManifestEntry = Omit<z.infer<typeof manifestEntry>, 'dataset'> & {
  dataset: DataFile['dataset'];
};

export type Manifest = { files: ManifestEntry[] };

export function parseDataFile(json: unknown): DataFile {
  return dataFile.parse(json);
}

export function parseManifest(json: unknown): Manifest {
  const files = manifest
    .parse(json)
    .files.filter((entry): entry is ManifestEntry =>
      DATASETS.includes(entry.dataset as DataFile['dataset']),
    );
  return { files };
}
