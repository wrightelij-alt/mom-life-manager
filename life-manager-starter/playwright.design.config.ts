import { defineConfig, devices } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';

const baseURL = 'http://127.0.0.1:6007';
const viewports = [
  { name: 'width-320', width: 320, height: 720 },
  { name: 'width-390', width: 390, height: 844 },
  { name: 'width-768', width: 768, height: 900 },
  { name: 'width-1440', width: 1440, height: 1000 },
  { name: 'width-1920', width: 1920, height: 1080 },
];

export default defineConfig({
  testDir: './tests/design',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  workers: 1,
  reporter: 'list',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  outputDir: path.join(os.tmpdir(), 'mom-life-manager-design-playwright-results'),
  use: {
    baseURL,
    trace: 'off',
  },
  projects: [
    ...viewports.map(({ name, width, height }) => ({
      name,
      use: { ...devices['Desktop Chrome'], viewport: { width, height } },
    })),
    {
      name: 'touch-390',
      use: {
        ...devices['iPhone 13'],
        browserName: 'chromium' as const,
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: {
    command: 'node node_modules/storybook/dist/bin/dispatcher.js dev --host 127.0.0.1 --port 6007',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 600_000,
  },
});
