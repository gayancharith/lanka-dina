import holidays2026 from '../../data/holidays-2026.json';
import holidays2027 from '../../data/holidays-2027.json';
import nakath2027 from '../../data/nakath-2027.json';
import sampleTraditional from '../../data/sample-traditional.json';
import themes from '../../data/themes.json';
import type { Lagna } from '@/constants/lagnas';
import type { TraditionalRules } from '@/data/traditional-rules';
import type { NewHolidayRow, NewNakathRow } from '@/db/schema';
import type { ThemeRule } from '@/seasonal/theme-rules';

export type TranslatedText = { en: string; si?: string; ta?: string };

type DataFileHeader = {
  version: number;
  source: TranslatedText;
  sourceUrl?: string;
  retrievedAt: string;
};

export type HolidayFile = DataFileHeader & {
  dataset: 'holidays';
  year: number;
  items: NewHolidayRow[];
};

export type NakathFile = DataFileHeader & {
  dataset: 'nakath';
  year: number;
  countdownKey?: string;
  items: Omit<NewNakathRow, 'year'>[];
};

export type TraditionalFile = DataFileHeader & TraditionalRules & { dataset: 'traditional' };

export type AyaWayaFile = DataFileHeader & {
  dataset: 'aya-waya';
  year: number;
  items: { lagna: Lagna; aya: number; waya: number }[];
};

export type ThemesFile = DataFileHeader & { dataset: 'themes'; items: ThemeRule[] };

export type DataFile = HolidayFile | NakathFile | TraditionalFile | AyaWayaFile | ThemesFile;

export const DATASETS: DataFile['dataset'][] = [
  'holidays',
  'nakath',
  'traditional',
  'aya-waya',
  'themes',
];

export const bundledDataFiles = [
  holidays2026,
  holidays2027,
  nakath2027,
  sampleTraditional,
  themes,
] as DataFile[];
