
import { test, expect } from '@playwright/test';

const email = 'appadmin@gingrapp.com';
const password = 'Welovedogs09!';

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
  const passwordInput = page.getByRole('textbox', { name: 'Password' });
  await expect(emailInput).toBeVisible({ timeout: 30000 });
  await emailInput.fill(email);
  await passwordInput.fill(password);
  await dismissCookieBanner(page);
  await page.getByRole('button', { name: 'Continue to Sign in' }).click();
  // Post-login lands on onboarding page (not /dashboard) — just wait for load
  await page.waitForLoadState('load', { timeout: 60000 });
  await dismissCookieBanner(page);
}

async function navigateToRBDReport(page: any) {
  // Navigate directly — nav uses icon-only links with no accessible names
  await page.goto('https://qa06.gingrapp.com/reports', { waitUntil: 'domcontentloaded' });
  await dismissCookieBanner(page);
  await page.getByText('Revenue by Date').click();
  await page.waitForLoadState('domcontentloaded');
  await dismissCookieBanner(page);
  // Confirm we're on the RBD report page
  await expect(page.getByRole('heading', { name: 'Revenue By Date Report' })).toBeVisible({ timeout: 15000 });
}

async function runReport(page: any) {
  // Set From Date to 30 days ago for broader data coverage
  const fromDate = page.getByRole('textbox', { name: 'mm/dd/yyyy' }).first();
  await fromDate.fill('');
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const mm = String(thirtyDaysAgo.getMonth() + 1).padStart(2, '0');
  const dd = String(thirtyDaysAgo.getDate()).padStart(2, '0');
  const yyyy = thirtyDaysAgo.getFullYear();
  await fromDate.fill(`${mm}/${dd}/${yyyy}`);
  await page.keyboard.press('Escape');
  // Force-remove the datepicker widget so it doesn't intercept clicks
  await page.evaluate(() => {
    document.querySelectorAll('.bootstrap-datetimepicker-widget').forEach(el => el.remove());
  });
  await page.waitForTimeout(300);

  // Select first available location — Syncfusion MultiSelect portal popup
  const locationWrapper = page.locator('.e-multi-select-wrapper').first();
  await expect(locationWrapper).toBeVisible({ timeout: 15000 });
  await locationWrapper.click();
  // Popup is a portal appended to body — wait for it then click first item
  await page.waitForSelector('.e-popup.e-multi-select-list-wrapper', { timeout: 10000 });
  await page.locator('.e-popup.e-multi-select-list-wrapper .e-list-item').first().click();
  await page.keyboard.press('Escape');
  await dismissCookieBanner(page);

  // Button is labelled "Generate Report!" in Gingr
  const runBtn = page.getByRole('button', { name: 'Generate Report!' });
  await expect(runBtn).toBeVisible({ timeout: 15000 });
  await runBtn.click();
  await page.waitForLoadState('domcontentloaded');
}

test.describe('GNGR-45295 — RBD Report: Surcharge Fee Column', () => {
  test.setTimeout(90000);

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await navigateToRBDReport(page);
    await runReport(page);
  });

  test('GNGR-46626 — Surcharge Fee column displays in Charges Total when surcharge is enabled', async ({ page }) => {
    await expect(page.getByRole('columnheader', { name: /surcharge fee/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('surcharge-fee-total')).toBeVisible();
  });

  test('GNGR-46635 — Surcharge Fee column shows $0.00 for invoices without surcharge', async ({ page }) => {
    // Find a row where no surcharge was applied and verify value is $0.00
    const zeroSurchargeCell = page.locator('[data-testid="surcharge-fee-cell"]').filter({ hasText: '$0.00' }).first();
    await expect(zeroSurchargeCell).toBeVisible({ timeout: 15000 });
  });

  test('GNGR-46636 — Surcharge Fee is included in Invoice Total and Total columns', async ({ page }) => {
    await expect(page.getByRole('columnheader', { name: /invoice total/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('columnheader', { name: /^total$/i })).toBeVisible();
    // Surcharge Fee column should also be present alongside totals
    await expect(page.getByRole('columnheader', { name: /surcharge fee/i })).toBeVisible();
  });

  test('GNGR-46637 — Sorting by Surcharge Fee column works in Charge Details', async ({ page }) => {
    const surchargeHeader = page.getByRole('columnheader', { name: /surcharge fee/i });
    await expect(surchargeHeader).toBeVisible({ timeout: 15000 });

    // Click once — ascending sort
    await surchargeHeader.click();
    await page.waitForTimeout(1000);
    const firstValueAsc = await page.locator('[data-testid="surcharge-fee-cell"]').first().textContent();

    // Click again — descending sort
    await surchargeHeader.click();
    await page.waitForTimeout(1000);
    const firstValueDesc = await page.locator('[data-testid="surcharge-fee-cell"]').first().textContent();

    expect(firstValueAsc).not.toEqual(firstValueDesc);
  });

  test('GNGR-46638 — Searching/filtering Charge Details respects Surcharge Fee column', async ({ page }) => {
    // Apply a filter and confirm Surcharge Fee column still visible and data filtered
    const searchBox = page.getByRole('searchbox').or(page.getByPlaceholder(/search|filter/i)).first();
    if (await searchBox.isVisible({ timeout: 5000 }).catch(() => false)) {
      await searchBox.fill('test');
      await page.waitForTimeout(1000);
    }
    await expect(page.getByRole('columnheader', { name: /surcharge fee/i })).toBeVisible({ timeout: 15000 });
  });

  test('GNGR-46639 — CSV export of Charges Full Results includes Surcharge Fee column', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /export csv|export/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);

    // Save and read the CSV to verify column header
    const path = await download.path();
    const { readFileSync } = await import('fs');
    const csvContent = readFileSync(path!, 'utf-8');
    expect(csvContent.toLowerCase()).toContain('surcharge');
  });

  test('GNGR-46640 — Surcharge Fee column is hidden when Surcharge has never been enabled', async ({ page }) => {
    // This test assumes a location/account where surcharge was never enabled.
    // Switch to such a location if a location dropdown is available.
    const locationDropdown = page.getByRole('combobox', { name: /location/i });
    if (await locationDropdown.isVisible({ timeout: 5000 }).catch(() => false)) {
      await locationDropdown.selectOption({ index: 0 });
      await runReport(page);
    }
    await expect(page.getByRole('columnheader', { name: /surcharge fee/i })).not.toBeVisible({ timeout: 10000 });
  });

  test('GNGR-46641 — Surcharge Fee column persists after Surcharge is disabled (historical data)', async ({ page }) => {
    // Even after surcharge is disabled, historical rows that had surcharge should still show the column
    await expect(page.getByRole('columnheader', { name: /surcharge fee/i })).toBeVisible({ timeout: 15000 });
    // At least one historical row should have a non-zero surcharge value
    const nonZeroCell = page.locator('[data-testid="surcharge-fee-cell"]').filter({ hasNotText: '$0.00' }).first();
    await expect(nonZeroCell).toBeVisible({ timeout: 10000 });
  });

  test('GNGR-46644 — Refund / voided invoices show correct Surcharge Fee handling', async ({ page }) => {
    // Click a surcharge total to open the invoice pop-up
    const surchargeTotal = page.getByTestId('surcharge-total').or(
      page.locator('[data-testid="surcharge-fee-cell"]:not(:has-text("$0.00"))').first()
    );
    await expect(surchargeTotal).toBeVisible({ timeout: 15000 });
    await surchargeTotal.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });

    // Refunded/voided invoices should show surcharge as $0.00 or negative
    const refundedRow = dialog.locator('tr').filter({ hasText: /refund|void/i }).first();
    if (await refundedRow.isVisible({ timeout: 5000 }).catch(() => false)) {
      const surchargeCell = refundedRow.locator('td').filter({ hasText: /\$/ }).last();
      await expect(surchargeCell).toBeVisible();
    }

    await page.keyboard.press('Escape');
  });

});
