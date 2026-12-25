import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const story = '/iframe.html?id=design-system-overview--dashboard&viewMode=story';

test.beforeEach(async ({ page }) => {
  await page.goto(story);
  await expect(page.getByRole('heading', { name: 'Today', level: 1 })).toBeVisible();
});

test('showcase passes axe checks in both approved themes', async ({ page }) => {
  let results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);

  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('bento layout reflows without horizontal overflow', async ({ page }) => {
  const layout = await page.locator('.dashboard-grid').evaluate(grid => {
    const featured = grid.querySelector('.dashboard-card--featured');
    if (!featured) throw new Error('Featured dashboard card is missing.');
    return {
      viewportWidth: document.documentElement.clientWidth,
      pageWidth: document.documentElement.scrollWidth,
      span: getComputedStyle(featured).gridColumnStart,
    };
  });

  expect(layout.pageWidth).toBeLessThanOrEqual(layout.viewportWidth);
  if (layout.viewportWidth <= 650) expect(layout.span).toBe('span 1');
  else if (layout.viewportWidth <= 900) expect(layout.span).toBe('span 6');
  else expect(layout.span).toBe('span 8');

  await expect(page.getByRole('status')).toContainText('Loading tasks');
  await expect(page.getByText('No priority selected')).toBeVisible();
  await expect(page.getByRole('alert')).toContainText("Couldn't save");
  await expect(page.getByLabel('Task title')).toBeVisible();
});

test('bento cards keep a clear featured-task hierarchy', async ({ page }) => {
  const hierarchy = await page.evaluate(() => {
    const featured = document.querySelector('.dashboard-card--featured');
    const featuredHeading = featured?.querySelector('h2');
    const regularHeading = document.querySelector('.dashboard-card:not(.dashboard-card--featured) h2');
    const metric = featured?.querySelector('.dashboard-card__metric');
    if (!featuredHeading || !regularHeading || !metric) throw new Error('Dashboard hierarchy is incomplete.');
    return {
      featuredHeading: getComputedStyle(featuredHeading).fontSize,
      regularHeading: getComputedStyle(regularHeading).fontSize,
      metric: getComputedStyle(metric).fontSize,
      listMarker: getComputedStyle(featured.querySelector('li')!, '::before').content,
    };
  });

  expect(hierarchy.featuredHeading).toBe('20px');
  expect(hierarchy.regularHeading).toBe('18px');
  expect(hierarchy.metric).toBe('30px');
  expect(hierarchy.listMarker).toBe('""');
});

test('theme control preserves both approved palettes', async ({ page }) => {
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', 'lavender-mist');
  await expect.poll(() => root.evaluate(element => getComputedStyle(element).getPropertyValue('--bg').trim()))
    .toBe('#F4F1F8');

  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(root).toHaveAttribute('data-theme', 'obsidian-lavender');
  await expect.poll(() => root.evaluate(element => getComputedStyle(element).getPropertyValue('--bg').trim()))
    .toBe('#15141F');
  await expect.poll(() => root.evaluate(element => getComputedStyle(element).getPropertyValue('--text').trim()))
    .toBe('#F0EEFC');

  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(root).toHaveAttribute('data-theme', 'lavender-mist');
});

test('floating navigation opens on hover and closes after its leave delay', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'touch-390', 'Touch interaction is tested separately.');

  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const orb = page.locator('.nav-orb');
  await orb.hover();
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  await expect(nav.getByRole('button', { name: 'Tasks' })).toBeVisible();

  await page.mouse.move(2, 2);
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  await expect(orb).toHaveAttribute('aria-expanded', 'false', { timeout: 1000 });
});

test('keyboard and touch navigation remain operable', async ({ page }, testInfo) => {
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const orb = page.locator('.nav-orb');
  await expect(nav.locator('.floating-links')).toHaveAttribute('id', await orb.getAttribute('aria-controls'));
  const todayLink = nav.locator('.floating-links button').filter({ hasText: 'Today' });
  const taskLink = nav.locator('.floating-links button').filter({ hasText: 'Tasks' });

  if (testInfo.project.name === 'touch-390') {
    await orb.tap();
    await expect(orb).toHaveAttribute('aria-expanded', 'true');
    await taskLink.tap();
  } else {
    await page.keyboard.press('Tab');
    await expect(orb).toBeFocused();
    await page.keyboard.press('Space');
    await expect(orb).toHaveAttribute('aria-expanded', 'true');
    await expect(orb).toBeFocused();
    await expect.poll(() => orb.evaluate(element => getComputedStyle(element).outlineStyle)).toBe('solid');
    await page.keyboard.press('Escape');
    await expect(orb).toHaveAttribute('aria-expanded', 'false');
    await expect(orb).toBeFocused();
    await page.keyboard.press('Space');
    await expect(orb).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    await expect(todayLink).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(taskLink).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(todayLink).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(orb).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(todayLink).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(taskLink).toBeFocused();
    await taskLink.hover();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(200);
    await expect(orb).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Enter');
  }

  await expect(taskLink).toHaveAttribute('aria-current', 'page');
  await expect(orb).toHaveAttribute('aria-expanded', 'false');
  if (testInfo.project.name !== 'touch-390') await expect(orb).toBeFocused();
});

test('touch drag saves the navigation position', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'touch-390', 'Touch gestures are covered in the touch project.');

  const handle = await page.locator('.nav-orb').boundingBox();
  if (!handle) throw new Error('Floating navigation handle is not visible.');
  const start = { x: handle.x + handle.width / 2, y: handle.y + handle.height / 2 };
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ id: 1, ...start }],
  });
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ id: 1, x: start.x + 80, y: start.y + 50 }],
  });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();

  await expect.poll(() => page.evaluate(() => localStorage.getItem('mom-life-nav-position')))
    .toBe(JSON.stringify({ left: start.x - handle.width / 2 + 80, top: start.y - handle.height / 2 + 50 }));
});

test('pointer click threshold and cancellation do not leave navigation stuck', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'touch-390', 'Touch gestures are covered by the tap and drag cases.');

  const orb = page.locator('.nav-orb');
  const nav = page.locator('.floating-nav');
  const initial = await orb.boundingBox();
  if (!initial) throw new Error('Floating navigation handle is not visible.');

  await orb.hover();
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  await page.mouse.move(initial.x + 24, initial.y + 24);
  await page.mouse.down();
  await page.mouse.move(initial.x + 26, initial.y + 26);
  await page.mouse.up();
  await expect(orb).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => localStorage.getItem('mom-life-nav-position'))).toBeNull();

  await page.mouse.move(2, 2);
  await orb.hover();
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  const expandedHandle = await orb.boundingBox();
  if (!expandedHandle) throw new Error('Expanded navigation handle is not visible.');
  await orb.evaluate(element => {
    element.addEventListener('gotpointercapture', event => {
      element.setAttribute('data-pointer-id', String((event as PointerEvent).pointerId));
    }, { once: true });
  });
  await page.mouse.move(expandedHandle.x + 24, expandedHandle.y + 24);
  await page.mouse.down();
  await expect(orb).toHaveAttribute('data-pointer-id', /\d+/);
  const pointerId = await orb.getAttribute('data-pointer-id');
  if (pointerId === null) throw new Error('Navigation did not capture the active pointer.');
  await page.mouse.move(expandedHandle.x + 44, expandedHandle.y + 44, { steps: 3 });
  await expect(nav).toHaveClass(/is-dragging/);
  await page.dispatchEvent('.nav-orb', 'pointercancel', { pointerId: Number(pointerId) });
  await expect(nav).not.toHaveClass(/is-dragging/);
  await expect.poll(async () => {
    const position = await nav.boundingBox();
    if (!position) throw new Error('Navigation is not visible after pointer cancellation.');
    return { x: position.x, y: position.y };
  }).toEqual({ x: 24, y: 24 });
  await page.mouse.up();
});

test('drag position persists and remains clamped after resize', async ({ page }) => {
  const orb = page.locator('.nav-orb');
  const initial = await orb.boundingBox();
  if (!initial) throw new Error('Floating navigation handle is not visible.');

  await page.mouse.move(initial.x + 24, initial.y + 24);
  await page.mouse.down();
  await page.mouse.move(initial.x + 104, initial.y + 74, { steps: 5 });
  await page.mouse.up();

  await expect.poll(() => page.locator('.floating-nav').evaluate(element => element.classList.contains('is-dragging')))
    .toBe(false);
  const saved = await page.evaluate(() => localStorage.getItem('mom-life-nav-position'));
  expect(saved).not.toBeNull();

  await page.setViewportSize({ width: 320, height: 640 });
  await page.reload();
  const bounds = await page.locator('.floating-nav').boundingBox();
  if (!bounds) throw new Error('Floating navigation is not visible after resize.');
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(640);
});

test('reduced motion removes navigation animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const duration = await page.locator('.floating-nav').evaluate(element => getComputedStyle(element).transitionDuration);
  const milliseconds = Math.max(...duration.split(',').map(value => Number.parseFloat(value) * (value.includes('ms') ? 1 : 1000)));
  expect(milliseconds).toBeLessThan(0.02);
});
