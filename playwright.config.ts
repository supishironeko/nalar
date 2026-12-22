import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);
const port = 4173;
const baseURL = `http://127.0.0.1:${port}/pahamin/`;
/** Set PW_CHANNEL=msedge or chrome to use an installed browser instead of downloading one. */
const channel = process.env.PW_CHANNEL;

// Tests run against the real Pages build on its subpath: run `npm run build:pages` first.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: `npx --no-install vite preview apps/web --mode pages --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: !isCI,
  },
  projects: channel
    ? [{ name: channel, use: { ...devices['Desktop Chrome'], channel } }]
    : [
        { name: 'chromium', use: devices['Desktop Chrome'] },
        { name: 'firefox', use: devices['Desktop Firefox'] },
        { name: 'webkit', use: devices['Desktop Safari'] },
        { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 800 }, hasTouch: true } },
      ],
});
