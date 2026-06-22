/// <reference types="node" />
import { test, expect } from '@playwright/test';

const email = 'appadmin@gingrapp.com';
const password = 'Welovedogs09!';

async function dismissCookieBanner(page: any) {
  await page.evaluate(() => {
    const el = document.querySelector('#usercentrics-root');
    if (el) el.remove();
  });
}

async function login(page: any) {
  await page.goto('https://qa06.gingrapp.com', { waitUntil: 'domcontentloaded' });
  await dismissCookieBanner(page);
  const emailInput = page.getByRole('textbox', { name: 'E-mail' });
  const passwordInput = page.getByRole('textbox', { name: 'Password' });
  await expect(emailInput).toBeVisible({ timeout: 30000 });
  await emailInput.fill(email!);
  await passwordInput.fill(password!);
  await page.getByRole('button', { name: 'Continue to Sign in' }).click();
  await page.waitForLoadState('domcontentloaded');
  await dismissCookieBanner(page);
}

async function goToSurchargeDashboard(page: any) {
  await page.goto('https://qa06.gingrapp.com/stripe/dashboard', { waitUntil: 'domcontentloaded' });
  await dismissCookieBanner(page);
  await page.getByRole('link', { name: /^Surcharge$/i }).click();
  await page.waitForLoadState('domcontentloaded');
  await dismissCookieBanner(page);
}

async function goToConfigureSurchargeRate(page: any) {
  await goToSurchargeDashboard(page);
  // If already enrolled the "Enroll" button is absent — navigate directly to the rate page
  const enrollBtn = page.getByRole('button', { name: 'Enroll in Surcharging' });
  if (await enrollBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await enrollBtn.click();
  } else {
    // Already enrolled — surcharge rate page is accessible via direct URL
    await page.goto('https://qa06.gingrapp.com/stripe/surcharge', { waitUntil: 'domcontentloaded' });
  }
  await dismissCookieBanner(page);
}

test.describe('Gingr — Global Search & Surcharge Configure Rate', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  // ─────────────────────────────────────────────
  // GNGR-14303 — Global search with multiple words
  // ─────────────────────────────────────────────

  // Search results render as links inside the nav bar.
  // All terms use "TEST" — "TEST Affenpinscher" is confirmed to exist in QA06.

  test('GNGR-14303 — search returns results for single word', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search...' }).fill('TEST');
    await expect(page.locator('nav a[href*="/animals/view"], nav a[href*="/owners/view"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('GNGR-14303 — search returns results for two words (first name + last name)', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search...' }).fill('TEST Affenpinscher');
    await expect(page.locator('nav a[href*="/animals/view"], nav a[href*="/owners/view"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('GNGR-14303 — search results not blank after space is added', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search...' }).fill('TEST ');
    await expect(page.locator('nav a[href*="/animals/view"], nav a[href*="/owners/view"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('GNGR-14303 — search returns results for word followed by space and character', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search...' }).fill('TEST A');
    await expect(page.locator('nav a[href*="/animals/view"], nav a[href*="/owners/view"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('GNGR-14303 — search returns results for first name in quotes then last name', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search...' }).fill('"TEST" Affenpinscher');
    await expect(page.locator('nav a[href*="/animals/view"], nav a[href*="/owners/view"]').first()).toBeVisible({ timeout: 10000 });
  });

  // ─────────────────────────────────────────────
  // GNGR-37167 — Configure Surcharge Rate page loads correctly
  // ─────────────────────────────────────────────

  test('GNGR-37167 — Surcharge Rate page loads with all UI elements', async ({ page }) => {
    await goToConfigureSurchargeRate(page);

    await expect(page.getByRole('heading', { name: 'Surcharge Rate' })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('Set the surcharge percentage that applies to all credit card transactions.')).toBeVisible();
    await expect(page.getByRole('slider')).toBeVisible();
    await expect(page.getByRole('spinbutton')).toBeVisible();
    await expect(page.locator('.rate-symbol').first()).toBeVisible();
    await expect(page.getByRole('spinbutton')).toHaveValue(/^3/);
    await expect(page.getByText('By choosing to assess a surcharge, you are responsible for')).toBeVisible();
    await expect(page.getByRole('button', { name: /Confirm Rate|Save Changes/i })).toBeVisible();
  });

  test('GNGR-37167 — sliding scale and input box update each other dynamically', async ({ page }) => {
    await goToConfigureSurchargeRate(page);

    // Move slider via ArrowDown and verify spinbutton reflects the new value
    const slider = page.getByRole('slider');
    const before = await page.getByRole('spinbutton').inputValue();
    await slider.focus();
    await page.keyboard.press('ArrowDown');
    const after = await page.getByRole('spinbutton').inputValue();
    expect(parseFloat(after)).toBeLessThan(parseFloat(before));
  });

  test('GNGR-37167 — surcharge rate accepts values between 0.01 and 3.00', async ({ page }) => {
    await goToConfigureSurchargeRate(page);

    await page.getByRole('spinbutton').fill('0.01');
    await page.getByRole('spinbutton').press('Tab');
    await expect(page.getByRole('spinbutton')).toHaveValue('0.01');

    await page.getByRole('spinbutton').fill('3.00');
    await page.getByRole('spinbutton').press('Tab');
    await expect(page.getByRole('spinbutton')).toHaveValue('3.00');
  });

  // ─────────────────────────────────────────────
  // GNGR-37169 — Confirm Rate button behaviour
  // ─────────────────────────────────────────────

  test('GNGR-37169 — Save Changes button is visible on the surcharge rate page', async ({ page }) => {
    await goToConfigureSurchargeRate(page);

    await expect(page.getByRole('button', { name: /Confirm Rate|Save Changes/i })).toBeVisible({ timeout: 10000 });
  });

  test('GNGR-37169 — navigating away from surcharge rate page is allowed', async ({ page }) => {
    await goToConfigureSurchargeRate(page);

    await page.locator('a[href="/dashboard"]').first().click();
    await page.waitForLoadState('domcontentloaded');

    // App allows navigation — user lands on Dashboard
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });
  });

  test('GNGR-37169 — editing rate enables Save Changes button', async ({ page }) => {
    await goToConfigureSurchargeRate(page);
    await dismissCookieBanner(page);

    // Mouse-drag the slider — the most realistic user interaction;
    // drag from near the right end (~max) toward the center (~mid)
    const slider = page.getByRole('slider');
    await slider.waitFor({ state: 'visible', timeout: 10000 });
    const box = await slider.boundingBox();
    if (box) {
      const startX = box.x + box.width * 0.85;
      const midY = box.y + box.height / 2;
      await page.mouse.move(startX, midY);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.40, midY, { steps: 20 });
      await page.mouse.up();
    }
    await page.waitForTimeout(500);

    await expect(page.getByRole('button', { name: /Save Changes/i })).toBeEnabled({ timeout: 10000 });
  });

  test('GNGR-37169 — Save Changes shows success toast after editing rate', async ({ page }) => {
    await goToConfigureSurchargeRate(page);
    await dismissCookieBanner(page);

    const slider = page.getByRole('slider');
    await slider.waitFor({ state: 'visible', timeout: 10000 });
    const box = await slider.boundingBox();
    if (box) {
      const startX = box.x + box.width * 0.85;
      const midY = box.y + box.height / 2;
      await page.mouse.move(startX, midY);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.40, midY, { steps: 20 });
      await page.mouse.up();
    }
    await page.waitForTimeout(500);

    const saveBtn = page.getByRole('button', { name: /Save Changes/i });
    await expect(saveBtn).toBeEnabled({ timeout: 10000 });
    await saveBtn.click();
    await expect(page.getByText(/confirmed|saved|updated|success/i)).toBeVisible({ timeout: 10000 });
  });

});
