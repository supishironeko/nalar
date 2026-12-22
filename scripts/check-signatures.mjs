// Verifies that every package in the lockfile carries a valid npm registry signature for its exact hash.
// Used instead of `npm audit signatures`, which stops in npm 10.9.3 with EMISSINGSIGNATUREKEY on
// @vitest/istanbul-lib-report even though that package's registry signature is valid.
// This does not verify provenance attestations.
import { createVerify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const REGISTRY = 'https://registry.npmjs.org';
const { packages } = JSON.parse(readFileSync(join(import.meta.dirname, '../package-lock.json'), 'utf8'));

async function getJson(path) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(`${REGISTRY}/${path}`, { signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (attempt === 3) throw error;
    }
  }
}

const { keys } = await getJson('-/npm/v1/keys');
const pemById = new Map(
  keys.map(({ keyid, key }) => [keyid, `-----BEGIN PUBLIC KEY-----\n${key}\n-----END PUBLIC KEY-----`]),
);

async function verify(name, { version, integrity }) {
  const { dist } = await getJson(`${name}/${version}`);
  if (!integrity || dist.integrity !== integrity) return 'lockfile hash differs from the registry';
  const signed = (dist.signatures ?? []).some(({ keyid, sig }) => {
    const pem = pemById.get(keyid);
    return pem && createVerify('SHA256').update(`${name}@${version}:${integrity}`).verify(pem, sig, 'base64');
  });
  return signed ? null : 'no valid registry signature';
}

const marker = 'node_modules/';
const queue = Object.entries(packages)
  .filter(([path, entry]) => path.includes(marker) && !entry.link)
  .map(([path, entry]) => [entry.name ?? path.slice(path.lastIndexOf(marker) + marker.length), entry]);
const total = queue.length;
const problems = [];

await Promise.all(
  Array.from({ length: 16 }, async () => {
    for (let next = queue.pop(); next; next = queue.pop()) {
      const [name, entry] = next;
      const problem = await verify(name, entry).catch((error) => `could not check: ${error.message}`);
      if (problem) problems.push(`${name}@${entry.version}: ${problem}`);
    }
  }),
);

if (total === 0) problems.push('The lockfile lists no packages.');
console.log(`Verified ${total - problems.length} of ${total} packages.`);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
