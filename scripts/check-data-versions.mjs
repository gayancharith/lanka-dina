// Phones only take a data file whose version is higher than the one they have, so a changed file
// with the same version never reaches them. Usage: node scripts/check-data-versions.mjs [base-ref]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const baseRef = process.argv[2] ?? 'origin/main';

function readAtBase(file) {
  try {
    return JSON.parse(execFileSync('git', ['show', `${baseRef}:${file}`], { encoding: 'utf8' }));
  } catch {
    return null;
  }
}

function withoutVersion({ version, ...rest }) {
  return rest;
}

const changedFiles = execFileSync(
  'git',
  ['diff', '--name-only', '--diff-filter=M', baseRef, '--', 'data/*.json'],
  { encoding: 'utf8' },
)
  .split('\n')
  .filter(Boolean);

const unbumped = changedFiles.filter((file) => {
  const before = readAtBase(file);
  const after = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!before || isDeepStrictEqual(withoutVersion(before), withoutVersion(after))) return false;
  return !(after.version > before.version);
});

if (unbumped.length > 0) {
  console.error(
    `These data files changed without a higher "version" than ${baseRef}, so phones would skip them:`,
  );
  for (const file of unbumped) console.error(`  ${file}`);
  console.error('Increase each version by 1 (see docs/DATA_SOURCES.md, "How to change data").');
  process.exit(1);
}
console.log(`Data versions OK against ${baseRef} (${changedFiles.length} changed files).`);
