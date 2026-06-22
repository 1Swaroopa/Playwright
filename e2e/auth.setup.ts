import { test as setup, expect } from '@playwright/test';
import path from 'path';

export const AUTH_FILE = path.join(__dirname, '../.auth/user.json');

setup('authenticate', async ({ page }) => {
  const baseUrl  = process.env.BASE_URL  ?? 'https://qa06.gingrapp.com';
  const email    = process.env.GINGR_EMAIL    ?? '';
  const password = process.env.GINGR_PASSWORD ?? '';

  if (!email || !password) {
    throw new Error('GINGR_EMAIL and GINGR_PASSWORD must be set in .env');
  }

  const res = await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  console.log('AUTH SETUP — status:', res?.status(), '| url:', page.url());
  console.log('AUTH SETUP — title:', await page.title());
  const bodySnippet = await page.locator('body').innerText().catch(() => '(empty)');
  console.log('AUTH SETUP — body:', bodySnippet.slice(0, 200));

  await expect(page.getByRole('textbox', { name: 'E-mail' })).toBeVisible({ timeout: 20000 });
  await page.getByRole('textbox', { name: 'E-mail' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Continue to Sign in' }).click();

  // The app may redirect to /help/setup after first login — navigate explicitly to dashboard
  await page.waitForLoadState('networkidle');
  if (!page.url().includes('/dashboard')) {
    await page.goto(`${baseUrl}/dashboard`, { waitUntil: 'networkidle' });
  }

  // Wait until the dashboard shell is loaded
  await expect(page.locator('.box-header').filter({ hasText: /Expected Today/ })).toBeVisible({ timeout: 30000 });

  await page.context().storageState({ path: AUTH_FILE });
});
