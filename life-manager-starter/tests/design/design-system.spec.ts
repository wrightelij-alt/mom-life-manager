import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const story = '/iframe.html?id=design-system-overview--dashboard&viewMode=story';

test.beforeEach(async ({ page }) => {
  await page.goto(story, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Today', level: 1 })).toBeVisible({ timeout: 30_000 });
});

test('showcase passes axe checks in both approved themes', async ({ page }) => {
  test.setTimeout(60_000);
  const orb = page.locator('.nav-orb');
  const runAxe = async () => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  };

  if (test.info().project.name === 'touch-390') await orb.tap();
  else await orb.hover();
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  await runAxe();

  if (test.info().project.name === 'touch-390') await orb.tap();
  else await orb.click();
  await expect(orb).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  if (test.info().project.name === 'touch-390') await orb.tap();
  else await orb.hover();
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  await runAxe();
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

  const leaveTime = Date.now();
  await page.mouse.move(2, 2);
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  await expect(orb).toHaveAttribute('aria-expanded', 'false', { timeout: 1000 });
  expect(Date.now() - leaveTime).toBeGreaterThanOrEqual(135);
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
    await orb.tap();
    await expect(orb).toHaveAttribute('aria-expanded', 'false');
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
    .not.toBeNull();
  const position = await page.evaluate(() => JSON.parse(localStorage.getItem('mom-life-nav-position') || 'null') as { left: number; top: number } | null);
  if (!position) throw new Error('Touch drag did not save its dropped position.');
  const expected = {
    left: start.x - handle.width / 2 + 80,
    top: start.y - handle.height / 2 + 50,
  };
  expect(Math.abs(position.left - expected.left)).toBeLessThanOrEqual(1);
  expect(Math.abs(position.top - expected.top)).toBeLessThanOrEqual(1);
});

test('pointer click threshold and cancellation do not leave navigation stuck', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'touch-390', 'Touch gestures are covered by the tap and drag cases.');

  const orb = page.locator('.nav-orb');
  const nav = page.locator('.floating-nav');
  const initial = await orb.boundingBox();
  if (!initial) throw new Error('Floating navigation handle is not visible.');
  const initialPosition = await nav.boundingBox();
  if (!initialPosition) throw new Error('Floating navigation is not visible.');

  await orb.hover();
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  await page.mouse.move(initial.x + 24, initial.y + 24);
  await page.mouse.down();
  await page.mouse.move(initial.x + 26, initial.y + 26);
  await page.mouse.up();
  await expect(orb).toHaveAttribute('aria-expanded', 'false');
  const positionAfterClick = await nav.boundingBox();
  if (!positionAfterClick) throw new Error('Floating navigation is not visible after a short click.');
  expect(positionAfterClick.x).toBe(initialPosition.x);
  expect(positionAfterClick.y).toBe(initialPosition.y);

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
  if (saved === null) throw new Error('Navigation did not save its dropped position.');
  const savedPosition = JSON.parse(saved) as { left: number; top: number };

  await page.reload();
  const restored = await page.locator('.floating-nav').boundingBox();
  if (!restored) throw new Error('Floating navigation is not visible after reload.');
  expect(restored.x).toBe(savedPosition.left);
  expect(restored.y).toBe(savedPosition.top);

  await page.setViewportSize({ width: 320, height: 640 });
  await page.reload();
  const bounds = await page.locator('.floating-nav').boundingBox();
  if (!bounds) throw new Error('Floating navigation is not visible after resize.');
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(640);
});

test('expanded navigation stays within every desktop viewport', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'touch-390', 'Desktop hover is tested separately.');

  const orb = page.locator('.nav-orb');
  const nav = page.locator('.floating-nav');
  await orb.hover();
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  const bounds = await nav.boundingBox();
  if (!bounds) throw new Error('Expanded navigation is not visible.');
  const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth);
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewportWidth);
});

test('touch drag saves a moved navigation position', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'touch-390', 'Touch gestures require the touch project.');

  const nav = page.locator('.floating-nav');
  const orb = page.locator('.nav-orb');
  const start = await orb.boundingBox();
  if (!start) throw new Error('Floating navigation handle is not visible.');

  const session = await page.context().newCDPSession(page);
  try {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: start.x + 27, y: start.y + 27 }],
    });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: start.x + 107, y: start.y + 77 }],
    });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
  } finally {
    await session.detach();
  }

  await expect.poll(() => nav.evaluate(element => element.classList.contains('is-dragging'))).toBe(false);
  const saved = await page.evaluate(() => localStorage.getItem('mom-life-nav-position'));
  expect(saved).not.toBeNull();
  if (saved === null) throw new Error('Touch drag did not save its dropped position.');
  const position = JSON.parse(saved) as { left: number; top: number };
  expect(position.left).toBeGreaterThan(start.x + 40);
  expect(position.top).toBeGreaterThan(start.y + 20);
  await page.reload();
  const restored = await nav.boundingBox();
  if (!restored) throw new Error('Floating navigation is not visible after touch-drag reload.');
  expect(restored.x).toBe(position.left);
  expect(restored.y).toBe(position.top);
});

test('navigation expands toward the side with more horizontal space', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'touch-390', 'Desktop hover is tested separately.');

  const nav = page.locator('.floating-nav');
  const orb = page.locator('.nav-orb');
  const initial = await nav.boundingBox();
  if (!initial) throw new Error('Floating navigation is not visible.');
  const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth);
  const targetX = viewportWidth - initial.width - 24;
  await page.mouse.move(initial.x + 27, initial.y + 27);
  await page.mouse.down();
  await page.mouse.move(targetX + 27, initial.y + 27, { steps: 5 });
  await page.mouse.up();
  await expect(nav).not.toHaveClass(/is-dragging/);

  await page.mouse.move(2, 2);
  await orb.hover();
  await expect(orb).toHaveAttribute('aria-expanded', 'true');
  await expect(nav).toHaveClass(/expands-left/);
  const expanded = await nav.boundingBox();
  if (!expanded) throw new Error('Expanded navigation is not visible.');
  expect(expanded.x).toBeGreaterThanOrEqual(0);
  expect(expanded.x + expanded.width).toBeLessThanOrEqual(viewportWidth);
});

test('reduced motion removes navigation animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const duration = await page.locator('.floating-nav').evaluate(element => getComputedStyle(element).transitionDuration);
  const milliseconds = Math.max(...duration.split(',').map(value => Number.parseFloat(value) * (value.includes('ms') ? 1 : 1000)));
  expect(milliseconds).toBeLessThan(0.02);
});
