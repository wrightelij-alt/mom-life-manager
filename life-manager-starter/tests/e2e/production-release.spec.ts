import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const uid = 'release-test-user';
const email = 'release-test@example.test';

function base64url(value: object) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function fakeIdToken() {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url({ alg: 'RS256', typ: 'JWT' });
  const payload = base64url({
    iss: 'https://securetoken.google.com/demo-life-manager-rules',
    aud: 'demo-life-manager-rules',
    auth_time: now,
    user_id: uid,
    sub: uid,
    iat: now,
    exp: now + 3600,
    email,
    email_verified: true,
    firebase: {
      identities: { email: [email] },
      sign_in_provider: 'password',
    },
  });
  return `${header}.${payload}.test-signature`;
}

// The production bundle cannot reach the local emulators (that hookup is development-only),
// so the test answers the two Firebase HTTP endpoints with an empty owner account.
async function mockFirebase(page: Page) {
  const token = fakeIdToken();
  await page.route('https://identitytoolkit.googleapis.com/**', (route) => {
    const url = route.request().url();
    const body = url.includes(':lookup')
      ? {
          kind: 'identitytoolkit#GetAccountInfoResponse',
          users: [
            {
              localId: uid,
              email,
              emailVerified: true,
              displayName: 'Release test',
              photoUrl: '',
              providerUserInfo: [
                {
                  providerId: 'password',
                  federatedId: email,
                  email,
                  rawId: email,
                  displayName: 'Release test',
                },
              ],
              passwordHash: 'test',
              salt: '',
              version: 0,
              passwordUpdatedAt: Date.now(),
              validSince: '0',
              lastLoginAt: String(Date.now()),
              createdAt: String(Date.now() - 1000),
              disabled: false,
            },
          ],
        }
      : {
          kind: 'identitytoolkit#VerifyPasswordResponse',
          localId: uid,
          email,
          displayName: 'Release test',
          idToken: token,
          registered: true,
          refreshToken: 'test-refresh-token',
          expiresIn: '3600',
        };
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });
  await page.route('https://securetoken.googleapis.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        access_token: token,
        id_token: token,
        refresh_token: 'test-refresh-token',
        expires_in: '3600',
        token_type: 'Bearer',
        user_id: uid,
        project_id: 'demo-life-manager-rules',
      }),
    }),
  );
  // Firestore's web SDK listens over Google's WebChannel protocol on one endpoint.
  // Answer the listen handshake with an empty collection snapshot.
  await page.route('https://firestore.googleapis.com/**', (route) => {
    const request = route.request();
    if (!request.url().includes('/Listen/channel') || request.method() !== 'POST') {
      return route.fulfill({ status: 200, contentType: 'text/plain', body: '' });
    }
    const form = new URLSearchParams(request.postData() || '');
    const first = form.get('req0___data__');
    if (!first) return route.fulfill({ status: 200, contentType: 'text/plain', body: '' });
    const parsed = JSON.parse(first) as { addTarget?: { targetId?: number } };
    const targetId = parsed.addTarget?.targetId ?? 1002;
    const frames: unknown[] = [
      [0, ['c', 'testsession123456', '', 8, 12, 30000]],
      [1, [{ targetChange: { targetChangeType: 'ADD', targetIds: [targetId] } }]],
      [
        2,
        [
          {
            targetChange: {
              targetChangeType: 'CURRENT',
              targetIds: [targetId],
              readTime: '2026-01-01T00:00:00Z',
              resumeToken: 'test-resume-token',
            },
          },
        ],
      ],
    ];
    const body = frames
      .map((frame) => {
        const json = JSON.stringify(frame);
        return `${json.length}\n${json}`;
      })
      .join('');
    return route.fulfill({ status: 200, contentType: 'text/plain; charset=utf-8', body });
  });
}

async function signIn(page: Page) {
  await page.goto('/');
  await expect(page.getByText('Setup incomplete.')).toHaveCount(0);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('ReleaseTestOnly123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Signed in', { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveTitle('Lavender');
  await expect(page.getByRole('banner').getByText('Lavender', { exact: true })).toBeVisible();
}

async function openMenu(page: Page) {
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const toggle = nav.locator('.nav-orb');
  await toggle.focus();
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.press('Enter');
  return nav;
}

const releasedPages: Array<{
  section: string;
  pageName: string;
  heading: string;
}> = [
  { section: 'Today', pageName: 'Daily Briefing', heading: 'Daily Briefing' },
  { section: 'Planning', pageName: 'Master Calendar', heading: 'Master Calendar' },
  { section: 'Family', pageName: 'Family Activities', heading: 'Family Activities' },
  { section: 'Faith', pageName: 'Daily Mass Readings', heading: 'Daily Mass Readings' },
  { section: 'Kitchen', pageName: 'Weekly Meal Planner', heading: 'Weekly Meal Planner' },
  { section: 'Home', pageName: 'Cleaning Schedule', heading: 'Cleaning Schedule' },
  { section: 'Wellness', pageName: 'Walking Tracker', heading: 'Walking Tracker' },
  { section: 'Personal, Travel & Holidays', pageName: 'Packing Lists', heading: 'Packing Lists' },
  { section: 'Settings & Automation', pageName: 'Settings', heading: 'Settings' },
];

test('production build releases every personal section and hides DPC', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mockFirebase(page);
  await signIn(page);

  // Menu: Today, Tasks and nine released section directories. DPC stays hidden.
  let nav = await openMenu(page);
  const items = nav.locator('.floating-links button');
  await expect(items.first()).toBeVisible();
  expect(await items.count()).toBe(11);
  await expect(nav.getByRole('button', { name: /DPC/ })).toHaveCount(0);
  for (const { section } of releasedPages) {
    await expect(nav.getByRole('button', { name: new RegExp(`^${section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} · Pages$`) })).toBeVisible();
  }

  // Page menu (context links): search and browse only released pages.
  await page.locator('.page-menu > summary').click();
  await page.locator('.page-finder > summary').click();
  const finder = page.locator('.page-finder');
  await finder.getByLabel('Search page names and sections').fill('Practice Growth');
  await expect(finder.getByText('No matching available pages.')).toBeVisible();
  await finder.getByLabel('Search page names and sections').fill('Prayer Dashboard');
  await expect(finder.getByRole('button', { name: /Prayer Dashboard/ })).toBeVisible();
  await page.locator('.page-menu details').filter({ hasText: 'Browse sections' }).locator('summary').click();
  const browse = page.getByRole('navigation', { name: 'Section shortcuts' });
  expect(await browse.getByRole('button').count()).toBe(9);
  await expect(browse.getByRole('button', { name: 'DPC & Professional' })).toHaveCount(0);
  await page.locator('.page-menu > summary').click();

  // Open one real page in each released section through its section directory.
  for (const { section, pageName, heading } of releasedPages) {
    nav = await openMenu(page);
    const sectionLabel = new RegExp(`^${section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} · Pages$`);
    const sectionButton = nav.getByRole('button', { name: sectionLabel });
    await sectionButton.focus();
    await sectionButton.press('Enter');
    const article = page
      .locator('.section-directory-list article')
      .filter({ has: page.getByRole('heading', { name: pageName, exact: true }) });
    await expect(article).toBeVisible({ timeout: 10_000 });
    await expect(article.getByText('Available', { exact: true })).toBeVisible();
    await expect(article.getByText('Coming later')).toHaveCount(0);
    await article.getByRole('button', { name: /Open page/ }).click();
    await expect(page.getByRole('heading', { name: heading, exact: true }).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('main')).not.toContainText(/development preview/i);
    await expect(page.locator('main')).not.toContainText('Pre-release');
  }
  // Settings offers a manual JSON export. Restore and automatic backup are not implemented.
  page.once('dialog', (dialog) => void dialog.accept());
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download JSON export' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(
    /^lavender-export-\d{4}-\d{2}-\d{2}\.json$/,
  );
  const filePath = await download.path();
  const exported = JSON.parse(readFileSync(filePath!, 'utf8')) as {
    format: string;
    version: number;
    records: unknown[];
  };
  expect(exported.format).toBe('mom-life-manager-records');
  expect(exported.version).toBe(1);
  expect(exported.records).toEqual([]);
  expect(errors).toEqual([]);
});
