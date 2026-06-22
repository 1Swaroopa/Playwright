import { test, expect } from '@playwright/test';
test('probe login page', async ({ page }) => {
  const res = await page.goto('https://qa06.gingrapp.com', { waitUntil: 'domcontentloaded' });
  console.log('STATUS:', res?.status());
  console.log('URL:', page.url());
  const title = await page.title();
  console.log('TITLE:', title);
  const body = await page.locator('body').innerText().catch(() => '(empty)');
  console.log('BODY snippet:', body.slice(0, 300));
});
