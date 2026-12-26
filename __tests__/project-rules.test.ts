import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { dark, light } from '@/constants/colors';
import en from '@/locales/en.json';
import si from '@/locales/si.json';
import ta from '@/locales/ta.json';

type Translations = { [key: string]: string | Translations };

function flattenKeys(translations: Translations, prefix = ''): Record<string, string> {
  return Object.entries(translations).reduce<Record<string, string>>((flat, [key, value]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string'
      ? { ...flat, [fullKey]: value }
      : { ...flat, ...flattenKeys(value, fullKey) };
  }, {});
}

function listSourceFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listSourceFiles(entryPath);
    return /\.tsx?$/.test(entry.name) ? [entryPath] : [];
  });
}

const sourceDirectory = path.join(__dirname, '..', 'src');
const componentFiles = listSourceFiles(sourceDirectory);
const englishKeys = flattenKeys(en);

const tamilKeysAwaitingSourcedTerms = [
  'nakath.maruDirection',
  'nakath.kalaHorawaNow',
  'nakath.yourYear',
];

describe('translations', () => {
  it('has no empty English strings', () => {
    for (const [key, value] of Object.entries(englishKeys)) {
      expect({ key, value: value.trim() }).not.toEqual({ key, value: '' });
    }
  });

  it.each([
    ['si', si, []],
    ['ta', ta, tamilKeysAwaitingSourcedTerms],
  ])('%s translates every English key', (_, translations, awaitingKeys) => {
    const translatedKeys = flattenKeys(translations as Translations);
    const missingKeys = Object.keys(englishKeys).filter((key) => !(key in translatedKeys));
    expect(missingKeys).toEqual(awaitingKeys);
  });

  it.each([
    ['si', si],
    ['ta', ta],
  ])('%s only contains keys that exist in English', (_, translations) => {
    const unknownKeys = Object.keys(flattenKeys(translations as Translations)).filter(
      (key) => !(key in englishKeys),
    );
    expect(unknownKeys).toEqual([]);
  });

  it.each([
    ['si', si],
    ['ta', ta],
  ])('%s keeps every {{placeholder}} from English', (_, translations) => {
    for (const [key, value] of Object.entries(flattenKeys(translations as Translations))) {
      const placeholders = (text: string) => (text.match(/{{\s*\w+\s*}}/g) ?? []).sort();
      expect({ key, placeholders: placeholders(value) }).toEqual({
        key,
        placeholders: placeholders(englishKeys[key]),
      });
    }
  });
});

describe('color palettes', () => {
  it('define the same tokens in light and dark', () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });

  it('use six-digit hex colors', () => {
    for (const color of [...Object.values(light), ...Object.values(dark)]) {
      expect(color).toMatch(/^#[0-9A-F]{6}$/);
    }
  });
});

describe('source code', () => {
  it('uses theme tokens instead of hardcoded colors', () => {
    const hardcodedColor = /#[0-9a-fA-F]{3,8}\b|\b(?:text|bg|border)-(?:white|black)\b|rgba?\(/;
    const offenders = componentFiles.filter((file) =>
      hardcodedColor.test(fs.readFileSync(file, 'utf8')),
    );
    expect(offenders.map((file) => path.relative(sourceDirectory, file))).toEqual([]);
  });

  it('keeps UI text out of components', () => {
    const hardcodedJsxText = />\s*[A-Za-z][A-Za-z ]{2,}\s*</;
    const offenders = componentFiles.filter((file) =>
      hardcodedJsxText.test(fs.readFileSync(file, 'utf8')),
    );
    expect(offenders.map((file) => path.relative(sourceDirectory, file))).toEqual([]);
  });

  it('keeps nakath time text inside data and db, behind the nakath time value', () => {
    const storesSriLankaText = ['db', 'data'].map((folder) => path.join(sourceDirectory, folder));
    const offenders = componentFiles.filter(
      (file) =>
        !storesSriLankaText.some((folder) => file.startsWith(folder + path.sep)) &&
        /\b(parseNakathTime|startsAt|endsAt)\b/.test(fs.readFileSync(file, 'utf8')),
    );
    expect(offenders.map((file) => path.relative(sourceDirectory, file))).toEqual([]);
  });

  it('changes reminders only through the Reminders module, which reschedules notifications', () => {
    const mayUseReminderRows = ['data', 'db', 'notifications', 'reminders'].map((folder) =>
      path.join(sourceDirectory, folder),
    );
    const offenders = componentFiles.filter(
      (file) =>
        !mayUseReminderRows.some((folder) => file.startsWith(folder + path.sep)) &&
        /from '@\/data\/reminders'|import \{[^}]*\breminders\b[^}]*\} from '@\/db\/schema'/.test(
          fs.readFileSync(file, 'utf8'),
        ),
    );
    expect(offenders.map((file) => path.relative(sourceDirectory, file))).toEqual([]);
  });

  it('uses the language-aware Text component', () => {
    const textFromReactNative = /import \{[^}]*\bText\b[^}]*\} from 'react-native'/;
    const offenders = componentFiles.filter(
      (file) =>
        !file.endsWith(path.join('components', 'text.tsx')) &&
        textFromReactNative.test(fs.readFileSync(file, 'utf8')),
    );
    expect(offenders.map((file) => path.relative(sourceDirectory, file))).toEqual([]);
  });
});

const rootDirectory = path.join(__dirname, '..');
const readJson = (file: string) =>
  JSON.parse(fs.readFileSync(path.join(rootDirectory, file), 'utf8'));

describe('app config', () => {
  const { expo } = readJson('app.json');

  it('keeps the published app ID, which can never change', () => {
    expect(expo.android.package).toBe('com.gayanwitharana.lankadina');
    expect(expo.ios.bundleIdentifier).toBe('com.gayanwitharana.lankadina');
  });

  it('supports iPad, with rotation already allowed', () => {
    expect(expo.ios.supportsTablet).toBe(true);
    expect(expo.orientation).toBe('default');
  });

  it('declares that the iOS app uses only exempt encryption', () => {
    expect(expo.ios.config.usesNonExemptEncryption).toBe(false);
  });

  it('blocks Android permissions the app never uses', () => {
    expect(expo.android.blockedPermissions).toEqual(
      expect.arrayContaining([
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.SYSTEM_ALERT_WINDOW',
      ]),
    );
  });

  it('shows the same version as package.json', () => {
    expect(expo.version).toBe(readJson('package.json').version);
  });

  it('turns on real ads only in production builds', () => {
    const profilesWithRealAds = Object.entries(readJson('eas.json').build)
      .filter(
        ([, profile]) => (profile as { env?: Record<string, string> }).env?.EXPO_PUBLIC_REAL_ADS,
      )
      .map(([name]) => name);
    expect(profilesWithRealAds).toEqual(['production']);
  });

  it('keeps every screen in the shared centered column', () => {
    const screens = componentFiles
      .filter((file) => file.includes(`${path.sep}app${path.sep}`))
      .filter((file) => !file.endsWith('_layout.tsx'));
    const missingColumn = screens
      .filter((file) => !fs.readFileSync(file, 'utf8').includes('ScreenScrollView'))
      .map((file) => path.relative(path.join(sourceDirectory, 'app'), file));
    expect(missingColumn).toEqual([]);

    const screenScrollView = fs.readFileSync(
      path.join(sourceDirectory, 'components', 'screen-scroll-view.tsx'),
      'utf8',
    );
    expect(screenScrollView).toContain('max-w-column');
    expect(screenScrollView).not.toMatch(/max-w-\[600px\]/);
  });

  it('shows the ad banner only on Calendar, Upcoming and Nakath', () => {
    const screensWithAds = componentFiles
      .filter((file) => file.includes(`${path.sep}app${path.sep}`))
      .filter((file) => fs.readFileSync(file, 'utf8').includes('<AdBanner'))
      .map((file) => path.relative(path.join(sourceDirectory, 'app'), file))
      .sort();
    expect(screensWithAds).toEqual([
      '(tabs)/index.tsx',
      '(tabs)/nakath.tsx',
      '(tabs)/upcoming.tsx',
    ]);
  });
});

describe('tests', () => {
  it('find elements by role, label or text, not by test ID', () => {
    const testFiles = fs.readdirSync(__dirname).filter((file) => /\.tsx?$/.test(file));
    const offenders = testFiles.filter((file) =>
      /ByTestId\(/.test(fs.readFileSync(path.join(__dirname, file), 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});

describe('scripts', () => {
  it('can run every shell script directly', () => {
    const scriptsDirectory = path.join(rootDirectory, 'scripts');
    const notExecutable = fs
      .readdirSync(scriptsDirectory)
      .filter((file) => file.endsWith('.sh'))
      .filter((file) => (fs.statSync(path.join(scriptsDirectory, file)).mode & 0o111) === 0);
    expect(notExecutable).toEqual([]);
  });

  it('parses every shell script with bash -n', () => {
    const scriptsDirectory = path.join(rootDirectory, 'scripts');
    for (const file of fs.readdirSync(scriptsDirectory).filter((name) => name.endsWith('.sh'))) {
      execFileSync('bash', ['-n', path.join(scriptsDirectory, file)]);
    }
  });
});

describe('Play Store listings', () => {
  const listingDoc = fs.readFileSync(path.join(rootDirectory, 'docs', 'store-listing.md'), 'utf8');
  const listings = listingDoc
    .split(/^## /m)
    .filter((section) => /^(Main store listing|Sinhala listing|Tamil listing) \(/.test(section))
    .map((section) => {
      const [name, shortDescription, fullDescription] = [
        ...section.matchAll(/```\n([\s\S]*?)\n```/g),
      ].map(([, text]) => text);
      return { title: section.split('\n')[0], name, shortDescription, fullDescription };
    });
  const holidaySourceUrls = fs
    .readdirSync(path.join(rootDirectory, 'data'))
    .filter((file) => file.startsWith('holidays-'))
    .map((file) => readJson(path.join('data', file)).sourceUrl as string);

  it('has the English, Sinhala and Tamil listings', () => {
    expect(listings.map(({ title }) => title.split(' (')[0])).toEqual([
      'Main store listing',
      'Sinhala listing',
      'Tamil listing',
    ]);
  });

  it.each(listings.map((listing) => [listing.title, listing]))(
    '%s fits within Play limits',
    (_, { name, shortDescription, fullDescription }) => {
      expect(name.length).toBeLessThanOrEqual(30);
      expect(shortDescription.length).toBeLessThanOrEqual(80);
      expect(fullDescription.length).toBeLessThanOrEqual(4000);
    },
  );

  it.each(listings.map((listing) => [listing.title, listing]))(
    '%s links the source of every holiday year and closes with the independence statement',
    (_, { fullDescription }) => {
      const missingSources = holidaySourceUrls.filter((url) => !fullDescription.includes(url));
      expect(missingSources).toEqual([]);
      const lastParagraph =
        fullDescription
          .trim()
          .split(/\n\s*\n/)
          .at(-1) ?? '';
      expect(lastParagraph).toMatch(/^Lankadina /);
    },
  );

  it('never calls the English listing official', () => {
    expect(listings[0].fullDescription).not.toMatch(/official/i);
  });
});

describe('App Store listings', () => {
  const listingDoc = fs.readFileSync(path.join(rootDirectory, 'docs', 'store-listing.md'), 'utf8');
  const listings = listingDoc
    .split(/^## /m)
    .filter((section) => /^App Store (listing|Sinhala listing|Tamil listing) \(/.test(section))
    .map((section) => {
      const [name, subtitle, promotionalText, keywords, description] = [
        ...section.matchAll(/```\n([\s\S]*?)\n```/g),
      ].map(([, text]) => text);
      return {
        title: section.split('\n')[0],
        name,
        subtitle,
        promotionalText,
        keywords,
        description,
      };
    });
  const playListings = listingDoc
    .split(/^## /m)
    .filter((section) => /^(Main store listing|Sinhala listing|Tamil listing) \(/.test(section))
    .map((section) => {
      const [, , fullDescription] = [...section.matchAll(/```\n([\s\S]*?)\n```/g)].map(
        ([, text]) => text,
      );
      return fullDescription;
    });
  const holidaySourceUrls = fs
    .readdirSync(path.join(rootDirectory, 'data'))
    .filter((file) => file.startsWith('holidays-'))
    .map((file) => readJson(path.join('data', file)).sourceUrl as string);

  it('has the English, Sinhala and Tamil listings', () => {
    expect(listings.map(({ title }) => title.split(' (')[0])).toEqual([
      'App Store listing',
      'App Store Sinhala listing',
      'App Store Tamil listing',
    ]);
  });

  it.each(listings.map((listing) => [listing.title, listing]))(
    '%s fits within App Store limits',
    (_, { name, subtitle, promotionalText, keywords, description }) => {
      expect(name.length).toBeLessThanOrEqual(30);
      expect(subtitle.length).toBeLessThanOrEqual(30);
      expect(promotionalText.length).toBeLessThanOrEqual(170);
      expect(Buffer.byteLength(keywords, 'utf8')).toBeLessThanOrEqual(100);
      expect(description.length).toBeLessThanOrEqual(4000);
      expect(keywords).not.toMatch(/,\s/);
      for (const keyword of keywords.split(',')) {
        expect(keyword.length).toBeGreaterThan(2);
      }
    },
  );

  it.each(listings.map((listing, index) => [listing.title, listing, playListings[index]]))(
    '%s reuses the Play description, links every holiday year and closes with the independence statement',
    (_, { description }, playDescription) => {
      expect(description).toBe(playDescription);
      const missingSources = holidaySourceUrls.filter((url) => !description.includes(url));
      expect(missingSources).toEqual([]);
      const lastParagraph =
        description
          .trim()
          .split(/\n\s*\n/)
          .at(-1) ?? '';
      expect(lastParagraph).toMatch(/^Lankadina /);
      expect(description).not.toMatch(/Ministry|mbs\.gov\.lk/i);
    },
  );

  it('never calls the English listing official', () => {
    expect(listings[0].description).not.toMatch(/official/i);
    expect(listings[0].subtitle).not.toMatch(/official/i);
    expect(listings[0].promotionalText).not.toMatch(/official/i);
    expect(listings[0].keywords).not.toMatch(/official/i);
  });

  it('uses the marketing site for support and AdMob, and Productivity as the category', () => {
    const appStoreSection = listingDoc.split(/^# App Store listing$/m)[1] ?? '';
    expect(appStoreSection).toContain('https://gayanwitharana.com');
    expect(appStoreSection).toMatch(/\*\*Primary category:\*\* Productivity/);
    expect(appStoreSection).toMatch(/No App Preview video/);
    expect(appStoreSection).toContain('lankadina@gayanwitharana.com');
  });
});

describe('agent instructions', () => {
  const agents = fs.readFileSync(path.join(rootDirectory, 'AGENTS.md'), 'utf8');
  const claude = fs.readFileSync(path.join(rootDirectory, 'CLAUDE.md'), 'utf8');

  it('keep CLAUDE.md a thin import of AGENTS.md, so every tool reads the same rules', () => {
    expect(claude.startsWith('@AGENTS.md\n')).toBe(true);
    expect(claude.split('\n').length).toBeLessThanOrEqual(15);
  });

  it('use no @ imports in AGENTS.md, which only Claude Code follows', () => {
    expect(agents.match(/^@\S+/gm)).toBeNull();
  });

  it('point only at files that exist', () => {
    const repoPath =
      /`((?:docs|scripts|data|src|\.maestro|\.github|__tests__|jest|site)\/[^`*{}[\]<> ]+\.\w+|[A-Z_]+\.md)`/g;
    const instructions = [
      'AGENTS.md',
      'docs/screens.md',
      'docs/data-model.md',
      'docs/design-tokens.md',
      'docs/e2e.md',
    ]
      .map((file) => fs.readFileSync(path.join(rootDirectory, file), 'utf8'))
      .join('\n');
    const missing = [...instructions.matchAll(repoPath)]
      .map(([, file]) => file)
      .filter((file) => !fs.existsSync(path.join(rootDirectory, file)));
    expect(missing).toEqual([]);
  });
});
