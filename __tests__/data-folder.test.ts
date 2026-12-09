import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { parseDataFile, parseManifest } from '@/data/data-file-schema';
import { bundledDataFiles } from '@/data/data-files';

const root = path.join(__dirname, '..');
const dataDirectory = path.join(root, 'data');
const fileNames = fs.readdirSync(dataDirectory).filter((name) => name.endsWith('.json'));
const readDataFile = (name: string): unknown =>
  JSON.parse(fs.readFileSync(path.join(dataDirectory, name), 'utf8'));

function buildSite(): string {
  const siteDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'lankadina-site-'));
  execFileSync('node', [path.join(root, 'scripts/build-data-site.mjs'), siteDirectory], {
    cwd: root,
  });
  return siteDirectory;
}

const readManifest = (siteDirectory: string, name: string) =>
  parseManifest(JSON.parse(fs.readFileSync(path.join(siteDirectory, name), 'utf8')));

describe('data folder', () => {
  it.each(fileNames)('%s is a valid data file named after its dataset and year', (name) => {
    const file = parseDataFile(readDataFile(name));
    const year = 'year' in file ? `-${file.year}` : '';
    expect(name).toMatch(new RegExp(`^(sample-)?${file.dataset}${year}\\.json$`));
  });

  it('names every holiday <year>-<slug>, so themes can find a holiday in any year', () => {
    for (const name of fileNames) {
      const file = parseDataFile(readDataFile(name));
      if (file.dataset !== 'holidays') continue;
      for (const holiday of file.items) {
        expect(holiday.id).toMatch(new RegExp(`^${holiday.date.slice(0, 4)}-[a-z0-9-]+$`));
      }
    }
  });

  it('points every holiday theme at a holiday that exists in the data', () => {
    const files = fileNames.map((name) => parseDataFile(readDataFile(name)));
    const holidayKeys = new Set(
      files.flatMap((file) =>
        file.dataset === 'holidays' ? file.items.map((item) => item.id.slice(5)) : [],
      ),
    );
    for (const file of files) {
      if (file.dataset !== 'themes') continue;
      for (const rule of file.items) {
        if (!('holiday' in rule)) continue;
        for (const key of typeof rule.holiday === 'string' ? [rule.holiday] : rule.holiday) {
          expect({ theme: rule.id, holiday: key, exists: holidayKeys.has(key) }).toEqual({
            theme: rule.id,
            holiday: key,
            exists: true,
          });
        }
      }
    }
  });

  it('bundles every published file with the app', () => {
    expect(fileNames.map(readDataFile)).toEqual(expect.arrayContaining(bundledDataFiles));
    expect(bundledDataFiles).toHaveLength(fileNames.length);
  });

  it('publishes every file and its version in manifest-v2, and the privacy policy', () => {
    const siteDirectory = buildSite();

    const manifest = readManifest(siteDirectory, 'manifest-v2.json');
    expect(manifest.files.map((entry) => entry.path)).toEqual([...fileNames].sort());
    for (const entry of manifest.files) {
      const published = parseDataFile(
        JSON.parse(fs.readFileSync(path.join(siteDirectory, entry.path), 'utf8')),
      );
      expect(entry.version).toBe(published.version);
    }
    expect(fs.readFileSync(path.join(siteDirectory, 'privacy.html'), 'utf8')).toContain(
      'Lankadina privacy policy',
    );
    fs.rmSync(siteDirectory, { recursive: true });
  });

  it('keeps manifest.json to the datasets that app versions up to 1.2.0 accept', () => {
    const siteDirectory = buildSite();

    const { files } = JSON.parse(
      fs.readFileSync(path.join(siteDirectory, 'manifest.json'), 'utf8'),
    ) as { files: { dataset: string }[] };
    expect(new Set(files.map((entry) => entry.dataset))).toEqual(
      new Set(['holidays', 'nakath', 'traditional']),
    );
    fs.rmSync(siteDirectory, { recursive: true });
  });
});
