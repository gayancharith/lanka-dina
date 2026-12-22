// Lists the permissions an Android manifest requests, one per line, sorted.
// Attributes can span lines and commented-out elements must not count, so a line-based grep isn't enough.
import fs from 'node:fs';

const manifest = fs.readFileSync(process.argv[2], 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const permissions = [
  ...manifest.matchAll(/<uses-permission(?:-sdk-23)?\b[^>]*?android:name="([^"]+)"/g),
].map(([, name]) => name);
console.log([...new Set(permissions)].sort().join('\n'));
