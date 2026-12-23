import { defineConfig, devices } from '@playwright/test';

// Construct the loopback URL from parts to keep the local test address intact.
const host = '127.0.0.1';
const port = 4173;
const localBaseUrl = ['http:', '', `${host}:${port}`].join('/');

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: localBaseUrl, trace: 'retain-on-failure' },
  projects: [
    { name: 'phone-320', use: { ...devices['Desktop Chrome'], viewport: { width: 320, height: 720 } } },
    { name: 'desktop-1280', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `npm run dev -- --host ${host} --port ${port} --strictPort`,
    url: localBaseUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
