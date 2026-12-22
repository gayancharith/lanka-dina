import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const DATA_DIRECTORY = 'data';
const PAGES_DIRECTORY = 'site';
const TIMELESS_YEAR = 0;
// App versions up to 1.2.0 read manifest.json and reject the whole manifest if it lists a dataset
// they don't know, so it keeps only these. Newer versions read manifest-v2.json, which lists
// every file, and skip datasets they don't know.
const FIRST_DATASETS = ['holidays', 'nakath', 'traditional', 'aya-waya'];
const siteDirectory = process.argv[2] ?? '_site';

rmSync(siteDirectory, { recursive: true, force: true });
mkdirSync(siteDirectory, { recursive: true });

const files = readdirSync(DATA_DIRECTORY)
  .filter((name) => name.endsWith('.json'))
  .sort()
  .map((name) => {
    const source = path.join(DATA_DIRECTORY, name);
    const { dataset, year = TIMELESS_YEAR, version } = JSON.parse(readFileSync(source, 'utf8'));
    copyFileSync(source, path.join(siteDirectory, name));
    return { path: name, dataset, year, version };
  });

for (const name of readdirSync(PAGES_DIRECTORY)) {
  copyFileSync(path.join(PAGES_DIRECTORY, name), path.join(siteDirectory, name));
}

function writeManifest(name, manifestFiles) {
  const manifest = `${JSON.stringify({ files: manifestFiles }, null, 2)}\n`;
  writeFileSync(path.join(siteDirectory, name), manifest);
}

writeManifest(
  'manifest.json',
  files.filter((file) => FIRST_DATASETS.includes(file.dataset)),
);
writeManifest('manifest-v2.json', files);
console.log(`Published ${files.length} data files to ${siteDirectory}`);
