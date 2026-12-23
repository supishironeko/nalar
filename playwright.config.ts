import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);
const port = 4173;
const baseURL = `http://127.0.0.1:${port}/nalar/`;
/** Set PW_CHANNEL=msedge or chrome to use an installed browser instead of downloading one. */
const channel = process.env.PW_CHANNEL;
/** The main suite runs without a backend. This second build has sign-in configured, like the live site. */
const loginPort = 4174;
const loginURL = `http://127.0.0.1:${loginPort}/nalar/`;
const loginSpec = /login\.spec\.ts$/;

// Tests run against the real Pages build on its subpath: run `npm run build:pages` first.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: [
    {
      command: `npx --no-install vite preview apps/web --mode pages --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
      url: baseURL,
      reuseExistingServer: !isCI,
    },
    {
      command: `npx --no-install vite build apps/web --mode pages --outDir dist-login && npx --no-install vite preview apps/web --mode pages --outDir dist-login --host 127.0.0.1 --port ${loginPort} --strictPort --bypass-lock`,
      url: loginURL,
      reuseExistingServer: false,
      env: { VITE_API_BASE_URL: 'https://api.example.test', VITE_GOOGLE_CLIENT_ID: 'test-client' },
    },
  ],
  testIgnore: loginSpec,
  projects: [
    {
      name: 'login',
      testMatch: loginSpec,
      testIgnore: [],
      use: { ...devices['Desktop Chrome'], ...(channel ? { channel } : {}), baseURL: loginURL },
    },
    ...(channel
      ? [{ name: channel, use: { ...devices['Desktop Chrome'], channel } }]
      : [
          { name: 'chromium', use: devices['Desktop Chrome'] },
          { name: 'firefox', use: devices['Desktop Firefox'] },
          { name: 'webkit', use: devices['Desktop Safari'] },
          { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 800 }, hasTouch: true } },
        ]),
  ],
});
