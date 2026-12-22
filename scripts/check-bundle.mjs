// Fails when the JavaScript a first-time visitor downloads for the home page exceeds the budget.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const LIMIT_KIB = 250;
const dist = join(import.meta.dirname, '../apps/web/dist');

const html = readFileSync(join(dist, 'index.html'), 'utf8');
// Vite lists the entry and every chunk it imports statically as script and modulepreload tags.
const urls = [
  ...html.matchAll(/<script[^>]+src="([^"]+\.js)"/g),
  ...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+\.js)"/g),
].map((match) => match[1]);

if (urls.length === 0) {
  console.error('No JavaScript found in dist/index.html. Run the build first.');
  process.exit(1);
}

let total = 0;
for (const url of new Set(urls)) {
  const file = url.slice(url.indexOf('assets/'));
  const bytes = gzipSync(readFileSync(join(dist, file)), { level: 9 }).length;
  total += bytes;
  console.log(`${(bytes / 1024).toFixed(1).padStart(7)} KiB  ${file}`);
}
console.log(`${(total / 1024).toFixed(1).padStart(7)} KiB  total gzip, limit ${LIMIT_KIB} KiB`);
if (total > LIMIT_KIB * 1024) {
  console.error('Home JavaScript is over budget. Load heavy modules on demand.');
  process.exit(1);
}
