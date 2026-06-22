import { test, expect } from '@playwright/test';

const email = 'appadmin@gingrapp.com';
const password = 'Welovedogs09!';
const CCP_URL = 'https://qa06.gingrapp.com/admin_settings/credit_card_processing';

async function dismissCookieBanner(page: any) {
  await page.evaluate(() => {
    const el = document.querySelector('#usercentrics-root');
    if (el) el.remove();
  });
}

async function loginAsAdmin(page: any) {
  await page.goto('https://qa06.gingrapp.com', { waitUntil: 'domcontentloaded' });
  await dismissCookieBanner(page);
  const emailInput = page.getByRole('textbox', { name: 'E-mail' });
  await expect(emailInput).toBeVisible({ timeout: 30000 });
  await emailInput.fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await dismissCookieBanner(page);
  await page.getByRole('button', { name: 'Continue to Sign in' }).click();
  await page.waitForLoadState('load', { timeout: 60000 });
  await dismissCookieBanner(page);
}

test.describe('CVF — Remove Convenience Fee Settings from Credit Card Processing Page', () => {
  test.setTimeout(90000);

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto(CCP_URL, { waitUntil: 'domcontentloaded' });
    await dismissCookieBanner(page);
    await expect(page.getByRole('heading', { name: 'Credit Card Processing' })).toBeVisible({ timeout: 15000 });
  });

  test('AC1 — No reference to CVF on Credit Card Processing page when viewed by Gingr Admin', async ({ page }) => {
    // THEN there is no reference to CVF anywhere on the page
    await expect(page.getByText(/convenience fee/i)).not.toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/\bCVF\b/)).not.toBeVisible({ timeout: 5000 });
  });

  test('AC2 — Convenience fee enable container is removed from Credit Card Processing page', async ({ page }) => {
    // The toggle/container that enables convenience fees must not exist in the DOM
    const cvfToggle = page.locator(
      '[id*="convenience"], [name*="convenience"], [class*="convenience"], ' +
      '[id*="cvf"], [name*="cvf"], [class*="cvf"]'
    );
    await expect(cvfToggle.first()).not.toBeVisible({ timeout: 5000 });
  });
});
