// Wave 6 full-platform browser verification against the real Pages build on /pahamin/.
// Run `npm run build:pages` first. Screenshots go to test-results/visual/ (never committed).
import { mkdirSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type Locator, type Page } from '@playwright/test';
import { MODULE_CATALOG_META, MODULE_IDS, type ModuleContent, type ModuleId } from '@pahamin/contracts';
import { CONTENT_LOADERS } from '@pahamin/content';

const VISUAL_DIR = 'test-results/visual';
const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
] as const;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const title = (id: ModuleId, locale: 'id' | 'en' = 'id') =>
  MODULE_CATALOG_META.find((item) => item.id === id)!.title[locale];

/** Every test fails if the page throws, logs a console error, or gets a 4xx/5xx response. */
const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`console.error: ${message.text()}`);
      });
      page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
      });
      await use(problems);
      expect(problems, 'page errors, console errors or failed requests').toEqual([]);
    },
    { auto: true },
  ],
});

async function openLab(page: Page, id: ModuleId, query = '') {
  await page.goto(`./#/lab/${id}${query}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title(id));
  await expect(page.locator('.controls .mono').first()).toHaveText(/^\d+\/\d+$/);
  await expect(page.getByText(/^Memuat (?:lab|kanvas|visualisasi) …$/)).toHaveCount(0);
}

const counter = (page: Page) => page.locator('.controls .mono').first();
const nextButton = (page: Page) => page.getByRole('button', { name: 'Maju', exact: true });

/** Clicks Next once and answers a prediction prompt if the step asks for one. */
async function next(page: Page) {
  const before = await counter(page).textContent();
  await nextButton(page).click();
  const dialog = page.locator('dialog[open]');
  await expect
    .poll(async () => (await dialog.count()) > 0 || (await counter(page).textContent()) !== before)
    .toBe(true);
  if ((await dialog.count()) > 0) {
    const git = dialog.getByRole('button', { name: 'B', exact: true });
    if ((await git.count()) > 0) await git.click();
    else await dialog.getByRole('button', { name: 'Jalankan dan lihat hasil' }).click();
    await expect(dialog).toHaveCount(0);
  }
  await expect(counter(page)).not.toHaveText(before ?? '');
}

async function playToEnd(page: Page) {
  for (let i = 0; i < 80 && (await nextButton(page).isEnabled()); i++) await next(page);
  await expect(nextButton(page)).toBeDisabled();
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const size = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  expect(size.scroll, `${label}: scrollWidth ${size.scroll} > innerWidth ${size.inner}`).toBeLessThanOrEqual(
    size.inner + 2,
  );
}

async function seriousAxe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  return violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map((violation) => `${violation.id} (${violation.impact}): ${violation.nodes.map((node) => node.target.join(' ')).slice(0, 3).join(' | ')}`);
}

async function answerQuizCorrectly(page: Page, content: ModuleContent) {
  const fieldsets = page.locator('aside fieldset');
  await expect(fieldsets).toHaveCount(content.quiz.length);
  for (const [i, question] of content.quiz.entries()) {
    const correct = question.options.find((option) => option.id === question.correctOptionId)!;
    const fieldset = fieldsets.nth(i);
    await fieldset.getByRole('radio', { name: correct.text.id, exact: true }).check();
    await expect(fieldset.locator('p.pass')).toHaveText(correct.feedback.id);
  }
  await page.getByRole('button', { name: 'Kirim kuis' }).click();
  await expect(page.getByRole('heading', { name: 'Skor · 100%' })).toBeVisible();
}

/** Terminal, Files and Diff are tabs on narrow screens and side by side on wide ones. */
async function tool(page: Page, name: 'Terminal' | 'Berkas' | 'Diff') {
  const tab = page.locator('.mobiletools').getByRole('button', { name, exact: true });
  if (await tab.isVisible()) await tab.click();
}

const activityItems = (page: Page, text: string): Locator =>
  page.locator('main ol li').filter({ hasText: new RegExp(`${text}\\s*$`) });

// ---------------------------------------------------------------------------------------------
test.describe('all 41 simulators: browser smoke', () => {
  for (const id of MODULE_IDS) {
    test(`${id} renders, steps, resets, and does not overflow`, async ({ page }) => {
      await openLab(page, id);
      const canvas = page.locator(id === 'F01' ? '.canvas' : '.lab-canvas');
      await expect(canvas).toBeVisible();
      await expect(canvas).not.toBeEmpty();
      expect((await canvas.innerText()).trim().length, `${id} canvas text`).toBeGreaterThan(0);

      await expect(counter(page)).toHaveText(/^0\/[1-9]\d*$/);
      const notesHeading = page.locator('aside h2').first();
      const presetHeading = await notesHeading.textContent();
      await next(page);
      await expect(counter(page)).toHaveText(/^1\/\d+$/);
      await expect(notesHeading).not.toHaveText(presetHeading ?? '');
      await expect(page.locator('aside dl').first()).toBeVisible();

      await page.getByRole('button', { name: 'Reset', exact: true }).click();
      await expect(counter(page)).toHaveText(/^0\/[1-9]\d*$/);
      await expect(notesHeading).toHaveText(presetHeading ?? '');
      await expectNoHorizontalOverflow(page, id);
    });
  }
});

// ---------------------------------------------------------------------------------------------
const JOURNEYS: { id: ModuleId; challengeId: string }[] = [
  { id: 'A01', challengeId: 'a01-ch-compare' },
  { id: 'B01', challengeId: 'b01-ch-avg-wait' },
  { id: 'C03', challengeId: 'c03-ch-seq-ack' },
  { id: 'D02', challengeId: 'd02-ch-cardinality' },
  { id: 'E02', challengeId: 'e02-ch-optimum' },
];

test.describe('learner journey per domain: demo -> challenge -> quiz -> progress -> reload', () => {
  for (const { id, challengeId } of JOURNEYS) {
    test(`${id}`, async ({ page }) => {
      test.setTimeout(120_000);
      const content = await CONTENT_LOADERS[id]();

      await openLab(page, id);
      await playToEnd(page);

      await openLab(page, id, `?tab=challenges&challenge=${challengeId}`);
      await playToEnd(page);
      // Answering a prediction prompt switches the panel to Experiment: go back to the exercise.
      await page.getByRole('button', { name: 'Latihan', exact: true }).click();
      await page.getByRole('button', { name: 'Periksa Jawaban' }).click();
      await expect(page.locator('aside div.pass[aria-live]')).toBeVisible();
      await expect(page.getByRole('button', { pressed: true }).getByLabel('Lulus')).toBeVisible();

      await openLab(page, id, '?tab=quiz');
      await answerQuizCorrectly(page, content);

      const verify = async () => {
        await page.goto('./#/progress');
        await expect(page.getByRole('heading', { level: 1, name: 'Progres saya' })).toBeVisible();
        const row = page.locator('main .row.spread.ruled').filter({ hasText: title(id) });
        await expect(row).toContainText('Kuis terbaik 100%');
        await expect(page.locator('main section').first()).toContainText('1 latihan lulus');
        await expect(activityItems(page, `Latihan lulus ${challengeId}`)).toHaveCount(1);
        await expect(activityItems(page, 'Pelajaran selesai demo')).toHaveCount(1);
        await expect(activityItems(page, 'Kuis dikirim 100')).toHaveCount(1);
      };
      await verify();
      await page.reload();
      await verify();

      // Passing the same challenge again must not add a second achievement.
      await openLab(page, id, `?tab=challenges&challenge=${challengeId}`);
      await playToEnd(page);
      // Answering a prediction prompt switches the panel to Experiment: go back to the exercise.
      await page.getByRole('button', { name: 'Latihan', exact: true }).click();
      await page.getByRole('button', { name: 'Periksa Jawaban' }).click();
      await expect(page.locator('aside div.pass[aria-live]')).toBeVisible();
      await verify();
    });
  }

  test('F01 GitVisualizer: demo prediction, stage, diff, commit, branch, files, terminal help and error', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const content = await CONTENT_LOADERS.F01();

    // Guided demo with its prediction prompt.
    await openLab(page, 'F01');
    for (let i = 0; i < 20 && (await nextButton(page).isEnabled()); i++) {
      const before = await counter(page).textContent();
      await nextButton(page).click();
      const dialog = page.locator('dialog[open]');
      await expect.poll(async () => (await dialog.count()) > 0 || (await counter(page).textContent()) !== before).toBe(true);
      if ((await dialog.count()) > 0) {
        await expect(dialog).toContainText('Prediksi sebelum commit');
        await dialog.getByRole('button', { name: 'B', exact: true }).click();
        await expect(page.locator('aside p.pass')).toContainText('Commit menyimpan B');
      }
    }
    await expect(nextButton(page)).toBeDisabled();

    // Selective-commit challenge through the terminal.
    await openLab(page, 'F01', '?tab=challenges&challenge=f01-ch-staging');
    const terminal = page.getByRole('textbox', { name: 'Perintah Git' });
    const log = page.getByRole('log', { name: 'Riwayat terminal' });
    const diff = page.locator('section.box').filter({ has: page.getByRole('heading', { name: 'Diff', exact: true }) });
    const run = async (command: string) => {
      await tool(page, 'Terminal');
      await terminal.fill(command);
      await terminal.press('Enter');
      await expect(log).toContainText(`$ ${command}`);
    };

    await tool(page, 'Diff');
    await expect(diff).toContainText('-<h1>Beranda kelas</h1>');
    await expect(diff).toContainText('+<h1>Beranda kelas A</h1>');

    await run('git add index.html');
    await tool(page, 'Diff');
    await diff.getByRole('combobox', { name: 'Bandingkan' }).selectOption('1');
    await expect(diff).toContainText('+<h1>Beranda kelas A</h1>');
    await expect(diff).not.toContainText('Draf pribadi');

    await run('git commit -m "Perbarui judul"');
    await page.getByRole('button', { name: 'Periksa Jawaban' }).click();
    await expect(page.locator('aside div.pass[aria-live]')).toBeVisible();

    await run('git switch -c fitur');
    await expect(page.locator('.canvas')).toContainText('fitur');

    await run('help');
    await expect(log).toContainText('Supported commands');

    await run('git frobnicate');
    const error = log.locator('pre.error').last();
    await expect(error).toBeVisible();
    await expect(error).not.toContainText('f01.err.');

    await tool(page, 'Berkas');
    await page.getByRole('textbox', { name: 'Nama berkas' }).fill('catatan.txt');
    await page.getByRole('button', { name: 'Buat' }).click();
    await expect(page.getByRole('button', { name: /^catatan\.txt/ })).toBeVisible();

    await openLab(page, 'F01', '?tab=quiz');
    await answerQuizCorrectly(page, content);

    const verify = async () => {
      await page.goto('./#/progress');
      await expect(page.locator('main .row.spread.ruled').filter({ hasText: title('F01') })).toContainText(
        'Kuis terbaik 100%',
      );
      await expect(activityItems(page, 'Latihan lulus f01-ch-staging')).toHaveCount(1);
      await expect(activityItems(page, 'Pelajaran selesai demo')).toHaveCount(1);
    };
    await verify();
    await page.reload();
    await verify();
  });
});

// ---------------------------------------------------------------------------------------------
test.describe('cross-cutting flows', () => {
  test('home Git demo works without an account', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('lang', 'id');
    const step = page.locator('.figurehead .mono');
    await expect(step).toHaveText('Langkah 0 / 4');
    for (let i = 1; i <= 4; i++) {
      await page.getByRole('button', { name: 'Coba satu langkah' }).click();
      await expect(step).toHaveText(`Langkah ${i} / 4`);
    }
    await expect(page.locator('.annotation')).toContainText('Commit merekam B dari staging');
    await page.getByRole('button', { name: 'Coba lagi' }).click();
    await expect(step).toHaveText('Langkah 0 / 4');

    await page.getByRole('searchbox', { name: 'Cari modul' }).fill('git');
    await page.getByRole('button', { name: 'Cari', exact: true }).click();
    await expect(page).toHaveURL(/#\/explore\?q=git$/);
    await expect(page.getByRole('heading', { level: 2, name: title('F01') })).toBeVisible();
  });

  test('explore: bilingual search, synonyms, shareable filter URL, reset', async ({ page }) => {
    await page.goto('./#/explore');
    const count = page.locator('main p[aria-live]');
    await expect(count).toHaveText('41 / 41 modul');
    const search = page.getByRole('searchbox', { name: 'Cari modul' });

    await search.fill('pengurutan');
    await expect(page.getByRole('heading', { level: 2, name: title('A01') })).toBeVisible();
    await search.fill('quicksort');
    await expect(page.getByRole('heading', { level: 2, name: title('A01') })).toBeVisible();
    await search.fill('zzzz-tidak-ada');
    await expect(count).toHaveText('0 / 41 modul');
    await search.fill('');

    await page.goto('./#/explore?domain=F');
    await expect(count).toHaveText('8 / 41 modul');
    await page.reload();
    await expect(count).toHaveText('8 / 41 modul');
    await expect(page.getByRole('combobox', { name: 'Bidang' })).toHaveValue('F');

    await page.getByRole('button', { name: 'Reset filter' }).click();
    await expect(count).toHaveText('41 / 41 modul');
    await expect(page).not.toHaveURL(/domain=/);
  });

  test('language toggle ID/EN persists across reload', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('What changes after');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.goto('./#/lab/A01');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title('A01', 'en'));
    await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Bahasa Indonesia' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  });

  test('dark/light theme toggle persists across reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.getByRole('button', { name: 'Tema gelap' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: 'Tema terang' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('settings: unconfigured Google notice, guest continuation, export and import JSON', async ({ page }) => {
    await page.goto('./#/settings');
    await expect(page.getByText('Layanan belum dikonfigurasi')).toBeVisible();
    await page.getByRole('link', { name: 'Lanjutkan sebagai tamu' }).click();
    await expect(page).toHaveURL(/#\/$/);

    // Make some progress, export it, wipe it, and import it back.
    await openLab(page, 'B05');
    await page.getByRole('button', { name: 'Penanda' }).click();
    await expect(page.getByRole('button', { name: 'Penanda' })).toHaveAttribute('aria-pressed', 'true');

    await page.goto('./#/progress');
    const downloadEvent = page.waitForEvent('download');
    await page.getByRole('main').getByRole('button', { name: 'Ekspor JSON' }).click();
    const download = await downloadEvent;
    expect(download.suggestedFilename()).toBe('pahamin-progress.json');
    const exported = readFileSync(await download.path(), 'utf8');
    const parsed = JSON.parse(exported) as Record<string, unknown>;
    expect(JSON.stringify(parsed)).toContain('B05');
    expect(exported).not.toMatch(/sessionToken|Bearer|@gmail\.com/i);

    await page.getByRole('button', { name: 'Reset progres lokal' }).click();
    await page.getByRole('button', { name: 'Ya, hapus' }).click();
    await expect(page.getByText('Belum ada penanda.')).toBeVisible();

    await page.getByRole('textbox', { name: 'Atau tempel JSON' }).fill(exported);
    await page.getByRole('button', { name: 'Impor JSON' }).click();
    await expect(page.getByText(/^Modul diimpor · [1-9]\d*$/)).toBeVisible();
    await expect(page.getByRole('link', { name: title('B05'), exact: true })).toBeVisible();

    await page.getByRole('textbox', { name: 'Atau tempel JSON' }).fill('{"broken": ');
    await page.getByRole('button', { name: 'Impor JSON' }).click();
    await expect(page.getByText(/^Impor gagal/)).toBeVisible();
    await expect(page.getByRole('link', { name: title('B05'), exact: true })).toBeVisible();
  });

  test('glossary drawer opens from inside a lab and filters terms', async ({ page }) => {
    await openLab(page, 'C04');
    await page.getByRole('button', { name: 'Buka glosarium' }).click();
    const drawer = page.getByRole('dialog', { name: 'Glosarium' });
    await expect(drawer).toBeVisible();
    const terms = drawer.locator('dt');
    const total = await terms.count();
    expect(total).toBeGreaterThan(5);
    await drawer.getByRole('searchbox', { name: 'Cari istilah' }).fill('commit');
    await expect.poll(() => terms.count()).toBeLessThan(total);
    await expect(terms.first()).toBeVisible();
    await drawer.getByRole('searchbox', { name: 'Cari istilah' }).fill('zzzz-tidak-ada');
    await expect(drawer.getByText('Istilah tidak ditemukan')).toBeVisible();
    await drawer.getByRole('button', { name: 'Tutup' }).click();
    await expect(drawer).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title('C04'));
  });

  test('404 routes recover to home', async ({ page }) => {
    for (const route of ['#/tidak-ada', '#/lab/Z99']) {
      await page.goto(`./${route}`);
      await expect(page.getByRole('heading', { level: 1 })).toContainText('404');
      await page.getByRole('link', { name: 'Kembali ke beranda' }).click();
      await expect(page.locator('.figurehead .mono')).toHaveText('Langkah 0 / 4');
    }
  });
});

// ---------------------------------------------------------------------------------------------
const PAGES: { name: string; route: string; lab?: ModuleId }[] = [
  { name: 'home', route: './' },
  { name: 'explore', route: './#/explore' },
  { name: 'lab-F01', route: './#/lab/F01', lab: 'F01' },
  { name: 'lab-A01', route: './#/lab/A01', lab: 'A01' },
  { name: 'lab-B01', route: './#/lab/B01', lab: 'B01' },
  { name: 'lab-C03', route: './#/lab/C03', lab: 'C03' },
  { name: 'lab-D02', route: './#/lab/D02', lab: 'D02' },
  { name: 'lab-E02', route: './#/lab/E02', lab: 'E02' },
];

async function visit(page: Page, target: (typeof PAGES)[number]) {
  if (target.lab) {
    await page.goto(target.route);
    await expect(page.locator('.controls .mono').first()).toBeVisible();
    await expect(page.getByText(/^(?:Memuat|Loading) /)).toHaveCount(0);
    // Show a mid-demo state, not just the empty preset.
    await next(page);
  } else {
    await page.goto(target.route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
}

async function captureScreenshot(page: Page, path: string): Promise<void> {
  const physicalHeight = await page.evaluate(
    () => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) * (window.devicePixelRatio || 1),
  );
  // WebKit caps PNG screenshot dimensions at 32,767 physical pixels (e.g., 41-card Explore on HiDPI 200% text).
  const fullPage = physicalHeight <= 28_000;
  try {
    await page.screenshot({ path, fullPage });
  } catch (err) {
    if (fullPage && err instanceof Error && /32767/.test(err.message)) {
      await page.screenshot({ path, fullPage: false });
      return;
    }
    throw err;
  }
}

test.describe('visual, responsive and accessibility', () => {
  test.beforeAll(() => mkdirSync(VISUAL_DIR, { recursive: true }));

  for (const viewport of VIEWPORTS) {
    const size = `${viewport.width}x${viewport.height}`;
    test(`${size}: screenshots, no horizontal overflow, axe WCAG 2.2 AA`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize(viewport);
      const axe: string[] = [];
      for (const target of PAGES) {
        await visit(page, target);
        await captureScreenshot(page, `${VISUAL_DIR}/${size}-${target.name}.png`);
        await expectNoHorizontalOverflow(page, `${size} ${target.name}`);
        axe.push(...(await seriousAxe(page)).map((v) => `${target.name}: ${v}`));
      }
      expect(axe).toEqual([]);
    });
  }

  test('dark mode, English locale, and 200% text keep layout and contrast', async ({ page }) => {
    test.setTimeout(180_000);
    const axe: string[] = [];
    for (const viewport of [VIEWPORTS[0], VIEWPORTS[3]]) {
      const size = `${viewport.width}x${viewport.height}`;
      await page.setViewportSize(viewport);

      await page.goto('./');
      await page.getByRole('button', { name: 'Tema gelap' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      for (const target of PAGES.slice(0, 4)) {
        await visit(page, target);
        await captureScreenshot(page, `${VISUAL_DIR}/${size}-dark-${target.name}.png`);
        await expectNoHorizontalOverflow(page, `${size} dark ${target.name}`);
        axe.push(...(await seriousAxe(page)).map((v) => `dark ${size} ${target.name}: ${v}`));
      }
      await page.getByRole('button', { name: 'Tema terang' }).click();

      await page.getByRole('button', { name: 'English' }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      for (const target of [PAGES[0]!, PAGES[2]!]) {
        await page.goto(target.route);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.getByText(/^Loading /)).toHaveCount(0);
        await captureScreenshot(page, `${VISUAL_DIR}/${size}-en-${target.name}.png`);
        await expectNoHorizontalOverflow(page, `${size} en ${target.name}`);
        axe.push(...(await seriousAxe(page)).map((v) => `en ${size} ${target.name}: ${v}`));
      }
      await page.getByRole('button', { name: 'Bahasa Indonesia' }).click();

      for (const target of PAGES.slice(0, 4)) {
        await visit(page, target);
        await page.evaluate(() => {
          document.documentElement.style.fontSize = '200%';
        });
        await captureScreenshot(page, `${VISUAL_DIR}/${size}-text200-${target.name}.png`);
        await expectNoHorizontalOverflow(page, `${size} 200% ${target.name}`);
      }
    }
    expect(axe).toEqual([]);
  });

  test('keyboard only: skip link, visible focus order, and operating a lab', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Lewati ke konten' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();

    // From the top of a fresh page, Tab through every control until focus leaves the document.
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const seen = new Set<string>();
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const box = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return {
          key: `${el.tagName}:${el.textContent?.trim().slice(0, 30)}:${el.getAttribute('aria-label') ?? ''}:${Math.round(box.x)},${Math.round(box.y + scrollY)}`,
          visible: box.width > 0 && box.height > 0 && style.visibility !== 'hidden',
          outline: style.outlineStyle !== 'none' || style.boxShadow !== 'none',
        };
      });
      if (!info) break; // Focus left the last control: the natural end of the page, not a trap.
      expect(info.visible, `Tab ${i + 1} focused an invisible element: ${info.key}`).toBe(true);
      expect(info.outline, `Tab ${i + 1} has no visible focus indicator: ${info.key}`).toBe(true);
      expect(seen.has(info.key), `Tab ${i + 1} revisited ${info.key}: focus loop`).toBe(false);
      seen.add(info.key);
    }
    expect(seen.size, 'focus did not move through the header and page controls').toBeGreaterThanOrEqual(20);
    expect([...seen].some((key) => key.includes('Coba satu langkah')), 'home demo reachable by Tab').toBe(true);

    await openLab(page, 'A01');
    let reached = false;
    for (let i = 0; i < 80 && !reached; i++) {
      await page.keyboard.press('Tab');
      reached = await nextButton(page).evaluate((el) => el === document.activeElement);
    }
    expect(reached, 'Next button reachable by Tab').toBe(true);
    await page.keyboard.press('Enter');
    // A01 asks for a prediction first: answer the dialog with the keyboard as well.
    const dialog = page.locator('dialog[open]');
    await expect.poll(async () => (await dialog.count()) > 0 || (await counter(page).textContent()) !== '0/3').toBe(true);
    if ((await dialog.count()) > 0) {
      const run = dialog.getByRole('button', { name: 'Jalankan dan lihat hasil' });
      for (let i = 0; i < 10 && !(await run.evaluate((el) => el === document.activeElement)); i++) {
        await page.keyboard.press('Tab');
      }
      await expect(run).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(dialog).toHaveCount(0);
    }
    await expect(counter(page)).toHaveText(/^1\/\d+$/);
  });
});

// ---------------------------------------------------------------------------------------------
test('built dist serves cleanly under /pahamin/ and survives HashRouter reloads', async ({ page, request, baseURL }) => {
  expect(baseURL).toMatch(/\/pahamin\/$/);
  const html = await (await request.get('./')).text();
  const assets = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((match) => match[1]!);
  expect(assets.length).toBeGreaterThan(0);
  for (const asset of assets) {
    expect(asset.startsWith('/pahamin/assets/'), asset).toBe(true);
    expect((await request.get(new URL(asset, baseURL).href)).status(), asset).toBe(200);
  }

  const origin = new URL(baseURL!).origin;
  const outside: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.origin === origin && !url.pathname.startsWith('/pahamin/')) outside.push(url.pathname);
  });

  for (const [route, heading] of [
    ['#/lab/B01', title('B01')],
    ['#/explore?domain=C', 'Jelajahi modul'],
    ['#/progress', 'Progres saya'],
  ] as const) {
    await page.goto(`./${route}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    expect(page.url()).toBe(`${baseURL}${route}`);
  }
  expect(outside).toEqual([]);
});
