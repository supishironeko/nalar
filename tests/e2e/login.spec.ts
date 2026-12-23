// Runs against a build with sign-in configured (see playwright.config.ts). Google and the API are mocked.
import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const SHOTS = 'test-results/visual';
const TOKEN = 'memory-only-test-session';
const HEADERS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
const GOOGLE = `window.google = { accounts: { id: {
  initialize(o) { this.done = o.callback; },
  renderButton(node, o) {
    const b = document.createElement('button');
    b.textContent = 'Google test';
    b.style.width = o.width + 'px';
    b.onclick = () => this.done({ credential: 'test-id' });
    node.append(b);
  },
} } };`;

test.beforeAll(() => mkdirSync(SHOTS, { recursive: true }));
test.beforeEach(async ({ page }) => {
  await page.route('https://accounts.google.com/gsi/client', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: GOOGLE }),
  );
  await page.route('https://api.example.test/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    const inAnHour = new Date(Date.now() + 3_600_000).toISOString();
    const json =
      path === '/auth/challenge'
        ? { challengeId: 'one', nonce: 'nonce', expiresAt: inAnHour }
        : path === '/auth/google'
          ? { sessionToken: TOKEN, expiresAt: inAnHour, user: { userId: 'demo', syncConsentAt: null } }
          : { revoked: true };
    return route.fulfill({ json, headers: HEADERS });
  });
});

const gate = (page: Page) => page.getByRole('heading', { level: 1, name: 'Masuk ke lab' });
async function check(page: Page, name: string) {
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow, `${name} overflows`).toBeLessThanOrEqual(2);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map((v) => `${name}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
}

test('signing in on a locked lab opens that lab, and signing out returns to the gate', async ({ page }) => {
  await page.goto('./#/lab/A02?tab=quiz');
  await expect(gate(page)).toBeVisible();
  await page.getByRole('button', { name: 'Google test' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pencarian jalur');
  await expect(page.getByRole('button', { name: 'Kirim kuis' })).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
  expect(stored).not.toContain(TOKEN);
  await page.getByRole('button', { name: 'Keluar' }).click();
  await expect(gate(page)).toBeVisible();
  await expect(page.getByText('Anda sudah keluar.')).toBeVisible();
});

test('guests keep their choice after a reload and stay limited', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Lanjutkan sebagai tamu' }).click();
  await expect(page.getByRole('button', { name: 'Coba satu langkah' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Coba satu langkah' })).toBeVisible();
  await page.goto('./#/explore');
  await expect(page.getByText('Perlu masuk')).toHaveCount(35);
  await page.goto('./#/lab/B01');
  await expect(page.getByText(/belum terbuka untuk tamu/)).toBeVisible();
  await page.goto('./#/lab/B05');
  await expect(page.getByRole('button', { name: 'Maju', exact: true })).toBeVisible();
  await page.getByRole('main').getByRole('button', { name: 'Kuis' }).click();
  await expect(page.getByRole('button', { name: 'Kirim kuis' })).toHaveCount(0);
  await page.getByRole('main').getByRole('button', { name: 'Masuk untuk membuka' }).click();
  await expect(gate(page)).toBeVisible();
});

test('stays signed in while active past the one-hour token, then signs out after ten idle minutes', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('./#/lab/A02');
  await page.getByRole('button', { name: 'Google test' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pencarian jalur');
  for (let i = 0; i < 16; i++) {
    await page.clock.runFor('05:00');
    await page.mouse.move(200 + i * 5, 300);
  }
  await expect(page.getByRole('button', { name: 'Maju', exact: true })).toBeVisible();
  await page.goto('./#/settings');
  await expect(page.getByText(/Sesi server sudah berakhir/)).toBeVisible();

  await page.clock.runFor('09:05');
  await expect(page.getByRole('alert')).toContainText('Masih di sini?');
  await page.screenshot({ path: `${SHOTS}/login-idle-warning.png` });
  await page.getByRole('button', { name: 'Saya masih di sini' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.clock.runFor('09:30');
  await expect(gate(page)).toHaveCount(0);
  await page.clock.runFor('00:35');
  await expect(gate(page)).toBeVisible();
  await expect(page.getByText(/keluar otomatis setelah 10 menit/)).toBeVisible();

  // A new sign-in starts from zero.
  await page.getByRole('button', { name: 'Google test' }).click();
  await expect(gate(page)).toHaveCount(0);
  await page.clock.runFor('05:00');
  await expect(gate(page)).toHaveCount(0);
});

test('every menu and lab explains its inputs', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./');
  await page.getByRole('button', { name: 'Google test' }).click();
  await expect(page.getByRole('button', { name: 'Coba satu langkah' })).toBeVisible();
  for (const [name, route] of [
    ['home', '/'],
    ['explore', '/explore'],
    ['paths', '/paths'],
    ['challenges', '/challenges'],
    ['progress', '/progress'],
    ['settings', '/settings'],
    ['about', '/about'],
  ] as const) {
    // Change the hash only: a reload would end the in-memory session.
    await page.evaluate((to) => (location.hash = to), route);
    const guide = page.locator('details.guide');
    await expect(guide).toHaveCount(1);
    await guide.locator('summary').click();
    await expect(page.getByRole('heading', { name: 'Langkahnya' })).toBeVisible();
    await check(page, `guide-${name}`);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await page.evaluate(() => (location.hash = '/lab/F01'));
  await page.getByRole('button', { name: 'Harus isi apa? Buka panduan' }).click();
  await expect(page.getByRole('heading', { name: 'Coba ini dulu' })).toBeVisible();
  await page.getByText('Arti tombol ikon').click();
  await check(page, 'guide-lab-360');
});

for (const [width, height] of [
  [360, 800],
  [768, 1024],
  [1366, 768],
] as const) {
  test(`gate and guest pages at ${width}px: layout and accessibility`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('./');
    await expect(page.getByRole('button', { name: 'Google test' })).toBeVisible();
    await check(page, `login-${width}-gate`);
    await page.getByRole('button', { name: 'Tema gelap' }).click();
    await check(page, `login-${width}-gate-dark`);
    await page.getByRole('button', { name: 'Tema terang' }).click();
    await page.getByRole('button', { name: 'Lanjutkan sebagai tamu' }).click();
    for (const [name, route] of [
      ['home', './#/'],
      ['explore', './#/explore'],
      ['paths', './#/paths'],
      ['locked', './#/lab/A02'],
      ['quiz', './#/lab/F01?tab=quiz'],
    ] as const) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await check(page, `login-${width}-${name}`);
    }
  });
}
