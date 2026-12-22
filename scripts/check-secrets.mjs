// Looks for credentials and personal email addresses in files Git would track, and in the web build.
// Prints file, line and rule only. It never prints the matched text.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'apps/web/dist');

const RULES = [
  ['private key', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/],
  ['service account key file', /"private_key(?:_id)?"\s*:\s*"[^"]+"/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}/],
  ['Google OAuth secret', /\bGOCSPX-[0-9A-Za-z_-]{20,}/],
  ['Google access token', /\bya29\.[0-9A-Za-z_-]{20,}/],
  ['GitHub token', /\b(?:gh[pousr]_[0-9A-Za-z]{36,}|github_pat_[0-9A-Za-z_]{40,})/],
  ['JSON Web Token', /\beyJ[0-9A-Za-z_-]{20,}\.eyJ[0-9A-Za-z_-]{20,}\.[0-9A-Za-z_-]{20,}/],
  ['email address', /\b[A-Za-z0-9._%+-]+@(?!(?:[a-z0-9-]+\.)*example\.(?:com|org|net)\b)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/],
  ['filled backend secret', /^\s*(?:GOOGLE_SERVICE_ACCOUNT_\w+|GOOGLE_SHEETS_SPREADSHEET_ID|SESSION_SECRET)=\S+/],
];
const BUILD_RULES = [
  ...RULES,
  ['backend setting name in build', /GOOGLE_SERVICE_ACCOUNT|GOOGLE_SHEETS_SPREADSHEET_ID|SESSION_SECRET|ALLOW_TEST_AUTH/],
];
const FORBIDDEN_FILES = /(?:^|\/)(?:\.env|\.env\.local|\.dev\.vars|[^/]+\.(?:pem|key)|credentials\/[^/]+\.json)$/;

const findings = [];
function scan(file, rules) {
  const content = readFileSync(file);
  if (content.includes(0)) return;
  const name = relative(root, file).replaceAll('\\', '/');
  content.toString('utf8').split('\n').forEach((line, index) => {
    for (const [rule, pattern] of rules) if (pattern.test(line)) findings.push(`${name}:${index + 1}  ${rule}`);
  });
}

const tracked = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
}).split('\0').filter((name) => name && existsSync(join(root, name)));

for (const name of tracked) {
  if (FORBIDDEN_FILES.test(name)) findings.push(`${name}  file must not be tracked`);
  scan(join(root, name), RULES);
}
let built = 0;
if (existsSync(dist)) {
  for (const entry of readdirSync(dist, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    built += 1;
    scan(join(entry.parentPath, entry.name), BUILD_RULES);
  }
}

console.log(`Scanned ${tracked.length} source files and ${built} build files.`);
if (findings.length > 0) {
  console.error(findings.join('\n'));
  process.exit(1);
}
console.log('No secrets or personal email addresses found.');
