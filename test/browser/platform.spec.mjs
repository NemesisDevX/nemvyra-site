import { test, expect } from '@playwright/test';

test('public product pages navigate and keep distinct titles', async ({ page }) => {
  await page.goto('/products/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('One studio');
  await expect(page).toHaveTitle(/Products/);
  await page.locator('.site-nav a[href="/apps/"]').click();
  await expect(page).toHaveURL(/\/apps\/$/);
  await expect(page).toHaveTitle(/Apps — Tasbehati/);
  const play = page.locator('a[href*="play.google.com/store/apps/details"]');
  await expect(play.first()).toHaveAttribute('href', /id=com\.tasbehati\.ai\.pr/);
});

test('language toggle renders actual Arabic content in RTL, and reverses cleanly', async ({ page }) => {
  await page.goto('/products/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('[data-lang-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('[data-locale=ar] h1')).toBeVisible();
  await expect(page.locator('[data-locale=en] h1')).toBeHidden();
  await expect(page.locator('.site-nav a[href="/products/"]')).toHaveText('المنتجات');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await page.locator('[data-lang-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('light/dark/system theme changes and persists across page navigation', async ({ page }) => {
  await page.goto('/products/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.locator('[data-theme-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  const lightBackground = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
  await page.goto('/docs/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.locator('[data-theme-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference','system');
  await page.locator('[data-theme-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  const darkBackground = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(lightBackground).not.toBe(darkBackground);
});

test('real homepage waitlist is still present, without submitting test data', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#waitlist-en')).toBeVisible();
  await expect(page.locator('#waitlist-ar')).toBeHidden();
  await expect(page.locator('#waitlist-en input[type=email]')).toBeVisible();
  await expect(page.locator('#waitlist-en .cf-turnstile')).toHaveCount(1);
  await expect(page.locator('header a[href="/account/"]')).toBeVisible();
  await page.locator('#btn-ar').click();
  await expect(page.locator('#waitlist-en')).toBeHidden();
  await expect(page.locator('#waitlist-ar')).toBeVisible();
  await expect(page.locator('.site-footer [data-i18n-ar="التطبيقات"]')).toHaveText('التطبيقات');
});

test('account remains explicitly disabled and pricing never offers checkout', async ({ page }) => {
  await page.goto('/account/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button',{name:/Continue with Google/})).toBeDisabled();
  await expect(page.getByRole('button',{name:/Continue with email/})).toBeDisabled();
  await expect(page.locator('form')).toHaveCount(0);
  await page.goto('/pricing/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading',{name:'Pro',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Max',exact:true})).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
});

test('mobile English and Arabic pages do not cause document horizontal overflow', async ({ page }) => {
  await page.setViewportSize({width:375,height:812});
  await page.goto('/products/?lang=ar', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('lang','ar');
  await expect(page.locator('[data-locale=ar] h1')).toBeVisible();
  let metrics = await page.evaluate(() => ({
    docWidth: document.documentElement.scrollWidth, viewport: window.innerWidth
  }));
  expect(metrics.docWidth).toBeLessThanOrEqual(metrics.viewport+2);
  await page.locator('[data-lang-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  metrics = await page.evaluate(() => ({
    docWidth: document.documentElement.scrollWidth, viewport: window.innerWidth
  }));
  expect(metrics.docWidth).toBeLessThanOrEqual(metrics.viewport+2);
});


test('flagship workbench enters the first desktop viewport without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of ['/', '/elveyra/']) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const frame = page.locator('.wb-frame').first();
    await expect(frame).toBeVisible();
    const box = await frame.boundingBox();
    expect(box.y).toBeLessThan(850);
    expect(box.width).toBeGreaterThan(1000);
    const metrics = await page.evaluate(() => ({
      docWidth: document.documentElement.scrollWidth,
      viewport: window.innerWidth
    }));
    expect(metrics.docWidth).toBeLessThanOrEqual(metrics.viewport + 2);
  }
});

test('mobile home release ledger stays readable in RTL without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?lang=ar', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('#platform-home-ar .release-ledger')).toBeVisible();
  await expect(page.locator('#platform-home-ar .release-row')).toHaveCount(3);
  const metrics = await page.evaluate(() => ({
    docWidth: document.documentElement.scrollWidth,
    viewport: window.innerWidth
  }));
  expect(metrics.docWidth).toBeLessThanOrEqual(metrics.viewport + 2);
});

test('ELVEYRA Studio capture gallery switches tabs by click and keyboard without broken images', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.goto('/elveyra/', { waitUntil: 'load' });
  const tab1 = page.locator('#elv-en-t1');
  const tab2 = page.locator('#elv-en-t2');
  const tab6 = page.locator('#elv-en-t6');
  await expect(tab1).toHaveAttribute('aria-selected', 'true');
  const firstShotLoaded = await page.locator('#elv-en-p1 img').evaluate(img => img.complete && img.naturalWidth > 1000);
  expect(firstShotLoaded).toBe(true);
  await tab1.focus();
  await page.keyboard.press('ArrowRight');
  await expect(tab2).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#elv-en-p2')).toBeVisible();
  await tab6.click();
  await expect(tab6).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#elv-en-p6 .studio-badge.fixture')).toBeVisible();
  expect(errors).toEqual([]);
});

test('SYVRA page presents real capabilities and explicit limitations in EN and AR', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/syvra/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-locale=en] .reality-col.verified')).toBeVisible();
  await expect(page.locator('[data-locale=en] .reality-col.limits')).toBeVisible();
  await page.locator('[data-lang-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('[data-locale=ar] .reality-col.verified')).toBeVisible();
  await expect(page.locator('[data-locale=ar] .reality-col.limits')).toBeVisible();
});
