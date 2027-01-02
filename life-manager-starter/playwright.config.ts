import { defineConfig, devices } from '@playwright/test';
const host = '127.0.0.1';
const devPort = 4173;
const releasePort = 4174;
const devBaseUrl = ['http:', '', `${host}:${devPort}`].join('/');
const releaseBaseUrl = ['http:', '', `${host}:${releasePort}`].join('/');
// Authenticated suites require Firebase emulators and run under their own config.
const authenticatedSuites = ['**/faith-auth.spec.ts', '**/today-auth.spec.ts', '**/family-auth.spec.ts'];
export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { trace: 'retain-on-failure' },
  projects: [
    {
      name: 'phone-320',
      testIgnore: [...authenticatedSuites, '**/production-release.spec.ts'],
      use: { ...devices['Desktop Chrome'], baseURL: devBaseUrl, viewport: { width: 320, height: 720 } },
    },
    {
      name: 'desktop-1280',
      testIgnore: [...authenticatedSuites, '**/production-release.spec.ts'],
      use: { ...devices['Desktop Chrome'], baseURL: devBaseUrl, viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'release-desktop',
      testMatch: 'production-release.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: releaseBaseUrl, viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'release-phone',
      testMatch: 'production-release.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: releaseBaseUrl, viewport: { width: 375, height: 812 } },
    },
  ],
  webServer: [
    {
      command: `npm run dev -- --host ${host} --port ${devPort} --strictPort`,
      url: devBaseUrl,
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        VITE_FIREBASE_API_KEY: '',
        VITE_FIREBASE_AUTH_DOMAIN: '',
        VITE_FIREBASE_PROJECT_ID: '',
        VITE_FIREBASE_APP_ID: '',
      },
    },
    {
      // Production build release check: import.meta.env.DEV is false and Firebase HTTP is mocked by the test.
      command: `npx vite build --outDir dist-release && npx vite preview --outDir dist-release --host ${host} --port ${releasePort} --strictPort`,
      url: releaseBaseUrl,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        VITE_FIREBASE_API_KEY: 'demo-key',
        VITE_FIREBASE_AUTH_DOMAIN: 'demo-life-manager-rules.firebaseapp.com',
        VITE_FIREBASE_PROJECT_ID: 'demo-life-manager-rules',
        VITE_FIREBASE_APP_ID: '1:123456789:web:release-test',
      },
    },
  ],
});
