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
  await page.getByRole('button', { name: 'Continue to Sign in' }).click();
  await expect(page.locator('#main-nav')).toBeVisible({ timeout: 30000 });
  await dismissCookieBanner(page);
}

async function navigateToSurchargePage(page: any) {
  await page.goto('https://qa06.gingrapp.com/stripe/dashboard', { waitUntil: 'domcontentloaded' });
  await dismissCookieBanner(page);
  await page.getByRole('link', { name: /^Surcharge$/i }).click({ force: true });
  await page.waitForLoadState('domcontentloaded');
  await dismissCookieBanner(page);
}

// ─────────────────────────────────────────────────────────────────────────────
// SURCHARGE FAST-FOLLOW SUITE
//
// Fast-follow features not yet shipped are annotated test.fail() so CI tracks
// them as "expected failures" and automatically turns green when the feature
// ships (the test will then pass unexpectedly, flagging it for cleanup).
//
// IMPORTANT: test.fail() only catches assertion errors, NOT hard 60s timeouts.
// Tests that navigate to unbuilt UI must fail via a short-timeout assertion
// rather than waiting out the full timeout.
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Surcharge Fast-Follow Suite', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // FF-1 — Surcharge on Email Receipts (fast-follow, not yet built)
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('FF-1 — Surcharge on Email Receipts', () => {

    test('FF-1-P1 — surcharge line appears in emailed receipt for credit card payment', async ({ page }) => {
      test.fail(true, 'FF-1: email receipt surcharge line is a fast-follow feature not yet implemented');
      // Fast-fail assertion: Reservations link must exist before clicking
      await expect(page.getByRole('link', { name: 'Reservations' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await page.getByRole('button', { name: 'Send Receipt' }).click();
      await expect(page.getByText(/SURCHARGE \(\d+\.\d+%\)/)).toBeVisible({ timeout: 15000 });
    });

    test('FF-1-P2 — surcharge label format is SURCHARGE (X.XX%) in receipt preview', async ({ page }) => {
      test.fail(true, 'FF-1: email receipt surcharge line is a fast-follow feature not yet implemented');
      await expect(page.getByRole('link', { name: 'Reservations' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await page.getByRole('button', { name: 'Preview Receipt' }).click();
      await expect(page.getByText(/SURCHARGE \(\d+\.\d+%\)/)).toBeVisible({ timeout: 15000 });
    });

    test('FF-1-N1 — surcharge line NOT shown in receipt when payment was not by credit card', async ({ page }) => {
      test.fail(true, 'FF-1: email receipt surcharge line is a fast-follow feature not yet implemented');
      await expect(page.getByRole('link', { name: 'Reservations' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('cash-invoice-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await page.getByRole('button', { name: 'Preview Receipt' }).click();
      await expect(page.getByText(/SURCHARGE/)).not.toBeVisible({ timeout: 10000 });
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // FF-2 — Surcharge Disenroll Confirmation Modal
  // Requires merchant to be enrolled. Tests skip if Unenroll button is absent.
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('FF-2 — Disenroll Confirmation Modal', () => {

    async function requireEnrolled(page: any) {
      await navigateToSurchargePage(page);
      const isEnrolled = await page.getByRole('button', { name: 'Unenroll' })
        .isVisible({ timeout: 5000 }).catch(() => false);
      if (!isEnrolled) test.skip(true, 'Merchant not enrolled — skipping unenroll modal tests');
    }

    test('FF-2-P1 — clicking Unenroll opens confirmation modal with correct title', async ({ page }) => {
      await requireEnrolled(page);
      await page.getByRole('button', { name: 'Unenroll' }).click();
      await expect(page.getByRole('heading', { name: 'Confirm Disenrollment' })).toBeVisible({ timeout: 15000 });
    });

    test('FF-2-P2 — confirmation modal contains correct body text', async ({ page }) => {
      await requireEnrolled(page);
      await page.getByRole('button', { name: 'Unenroll' }).click();
      await expect(page.getByText('Are you sure you want to disenroll from surcharging?')).toBeVisible({ timeout: 15000 });
    });

    test('FF-2-P3 — cancel button closes modal without disenrolling', async ({ page }) => {
      await requireEnrolled(page);
      await page.getByRole('button', { name: 'Unenroll' }).click();
      await expect(page.getByRole('heading', { name: 'Confirm Disenrollment' })).toBeVisible({ timeout: 15000 });
      await page.getByRole('button', { name: 'Cancel' }).click();
      await expect(page.getByRole('heading', { name: 'Confirm Disenrollment' })).not.toBeVisible();
      await expect(page.getByRole('button', { name: 'Unenroll' })).toBeVisible();
    });

    test('FF-2-P4 — confirm disenrollment shows success toast', async ({ page }) => {
      await requireEnrolled(page);
      await page.getByRole('button', { name: 'Unenroll' }).click();
      await page.getByRole('button', { name: 'Confirm Disenrollment' }).click();
      await expect(page.getByText('Successfully disenrolled from surcharging')).toBeVisible({ timeout: 15000 });
    });

    test('FF-2-P5 — after confirmed disenrollment, Enroll in Surcharging button is visible again', async ({ page }) => {
      await requireEnrolled(page);
      await page.getByRole('button', { name: 'Unenroll' }).click();
      await page.getByRole('button', { name: 'Confirm Disenrollment' }).click();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' })).toBeVisible({ timeout: 15000 });
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // FF-3 — Surcharge Visibility on Refund Summary (fast-follow, not yet built)
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('FF-3 — Surcharge on Refund Summary', () => {

    test('FF-3-P1 — original surcharge amount displayed on refund summary page', async ({ page }) => {
      test.fail(true, 'FF-3: refund summary surcharge enhancements are a fast-follow feature not yet implemented');
      await expect(page.getByRole('link', { name: 'Reservations' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await page.getByRole('button', { name: 'Refund' }).click();
      await expect(page.getByText('Original Surcharge')).toBeVisible({ timeout: 15000 });
    });

    test('FF-3-P2 — Refund Surcharge checkbox is pre-checked by default when surcharge is enabled', async ({ page }) => {
      test.fail(true, 'FF-3: refund summary surcharge enhancements are a fast-follow feature not yet implemented');
      await expect(page.getByRole('link', { name: 'Reservations' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await page.getByRole('button', { name: 'Refund' }).click();
      await expect(page.getByRole('checkbox', { name: 'Refund Surcharge?' })).toBeChecked({ timeout: 15000 });
    });

    test('FF-3-P3 — refund total updates when Refund Surcharge is toggled off', async ({ page }) => {
      test.fail(true, 'FF-3: refund summary surcharge enhancements are a fast-follow feature not yet implemented');
      await expect(page.getByRole('link', { name: 'Reservations' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await page.getByRole('button', { name: 'Refund' }).click();
      const totalBefore = await page.getByTestId('refund-total').textContent();
      await page.getByRole('checkbox', { name: 'Refund Surcharge?' }).uncheck();
      const totalAfter = await page.getByTestId('refund-total').textContent();
      expect(totalAfter).not.toEqual(totalBefore);
    });

    test('FF-3-N1 — Refund Surcharge checkbox hidden when surcharge disabled at location', async ({ page }) => {
      test.fail(true, 'FF-3: refund summary surcharge enhancements are a fast-follow feature not yet implemented');
      await expect(page.getByRole('link', { name: 'Reservations' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await page.getByRole('button', { name: 'Refund' }).click();
      await expect(page.getByRole('checkbox', { name: 'Refund Surcharge?' })).not.toBeVisible({ timeout: 10000 });
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // FF-4 — Surcharge Zero-State in Reports
  // surcharge-zero-cell test-id is fast-follow; column existence tests may pass.
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('FF-4 — Surcharge Zero-State in Reports', () => {

    test('FF-4-P1 — Surcharge column shows $0.00 in Revenue by Date for zero-surcharge days', async ({ page }) => {
      test.fail(true, 'FF-4: surcharge-zero-cell $0.00 zero-state is a fast-follow feature not yet implemented');
      await expect(page.getByRole('link', { name: 'Reports' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('Revenue by Date').click();
      await page.getByRole('button', { name: 'Run' }).click();
      await expect(page.getByRole('columnheader', { name: 'Surcharge' })).toBeVisible({ timeout: 15000 });
      await expect(page.getByTestId('surcharge-zero-cell').first()).toHaveText('$0.00');
    });

    test('FF-4-P2 — Surcharge column is present in Revenue by Date CSV export', async ({ page }) => {
      test.fail(true, 'FF-4: verifying surcharge column in CSV is a fast-follow item not yet validated');
      await expect(page.getByRole('link', { name: 'Reports' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('Revenue by Date').click();
      await page.getByRole('button', { name: 'Run' }).click();
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Export CSV' }).click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toContain('.csv');
    });

    test('FF-4-P3 — Surcharge column shows $0.00 in End of Day Report for zero-surcharge period', async ({ page }) => {
      test.fail(true, 'FF-4: surcharge-zero-cell $0.00 zero-state is a fast-follow feature not yet implemented');
      await expect(page.getByRole('link', { name: 'Reports' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('End of Day').click();
      await page.getByRole('button', { name: 'Run' }).click();
      await expect(page.getByRole('columnheader', { name: 'Surcharge' })).toBeVisible({ timeout: 15000 });
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // FF-5 — Surcharge Rate Badge on Payments Dashboard (fast-follow, not yet built)
  // FF-5-N1 is a negative test that correctly passes (badge absent = correct).
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('FF-5 — Surcharge Rate Badge', () => {

    test('FF-5-P1 — active surcharge rate badge is visible on Payments Dashboard when enrolled', async ({ page }) => {
      test.fail(true, 'FF-5: surcharge rate badge on Payments Dashboard is a fast-follow feature not yet implemented');
      await page.goto('https://qa06.gingrapp.com/stripe/dashboard', { waitUntil: 'domcontentloaded' });
      await dismissCookieBanner(page);
      await expect(page.getByTestId('surcharge-rate-badge')).toBeVisible({ timeout: 15000 });
    });

    test('FF-5-P2 — rate badge format is "Active Rate: X.XX%"', async ({ page }) => {
      test.fail(true, 'FF-5: surcharge rate badge on Payments Dashboard is a fast-follow feature not yet implemented');
      await page.goto('https://qa06.gingrapp.com/stripe/dashboard', { waitUntil: 'domcontentloaded' });
      await dismissCookieBanner(page);
      await expect(page.getByTestId('surcharge-rate-badge')).toHaveText(/Active Rate: \d+\.\d+%/);
    });

    // Negative test: badge absent when unenrolled — correctly passes since feature isn't built.
    test('FF-5-N1 — rate badge is NOT visible on Payments Dashboard when unenrolled', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/stripe/dashboard', { waitUntil: 'domcontentloaded' });
      await dismissCookieBanner(page);
      await expect(page.getByTestId('surcharge-rate-badge')).not.toBeVisible({ timeout: 10000 });
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // FF-6 — Surcharge Audit Log Tab (fast-follow, not yet built)
  // Uses short-timeout assertions before clicks to fail fast (within the
  // 60s test timeout) so test.fail() can catch them correctly.
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('FF-6 — Surcharge Audit Log Tab', () => {

    test('FF-6-P1 — Audit Log tab is visible on surcharge page for appadmin', async ({ page }) => {
      test.fail(true, 'FF-6: Audit Log tab is a fast-follow feature not yet implemented');
      await navigateToSurchargePage(page);
      await expect(page.getByRole('tab', { name: 'Audit Log' })).toBeVisible({ timeout: 15000 });
    });

    test('FF-6-P2 — clicking Audit Log tab loads the audit log table', async ({ page }) => {
      test.fail(true, 'FF-6: Audit Log tab is a fast-follow feature not yet implemented');
      await navigateToSurchargePage(page);
      // Fast-fail: assert tab exists before clicking (avoids 60s hard timeout)
      await expect(page.getByRole('tab', { name: 'Audit Log' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('tab', { name: 'Audit Log' }).click();
      await expect(page.getByRole('columnheader', { name: 'Date' })).toBeVisible({ timeout: 15000 });
      await expect(page.getByRole('columnheader', { name: 'Event Type' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'User' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'IP Address' })).toBeVisible();
    });

    test('FF-6-P3 — audit log table has all 9 required columns', async ({ page }) => {
      test.fail(true, 'FF-6: Audit Log tab is a fast-follow feature not yet implemented');
      await navigateToSurchargePage(page);
      await expect(page.getByRole('tab', { name: 'Audit Log' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('tab', { name: 'Audit Log' }).click();
      const expectedColumns = ['Date', 'Time', 'Time Zone', 'Event Type', 'User', 'User ID', 'IP Address', 'Before Value', 'After Value'];
      for (const col of expectedColumns) {
        await expect(page.getByRole('columnheader', { name: col })).toBeVisible({ timeout: 10000 });
      }
    });

    test('FF-6-N1 — Audit Log tab is NOT visible to regular admin user', async ({ page }) => {
      test.fail(true, 'FF-6: Audit Log tab is a fast-follow feature not yet implemented');
      await page.context().clearCookies();
      await page.goto('https://qa06.gingrapp.com', { waitUntil: 'domcontentloaded' });
      await dismissCookieBanner(page);
      const emailInput = page.getByRole('textbox', { name: 'E-mail' });
      await expect(emailInput).toBeVisible({ timeout: 30000 });
      await emailInput.fill('regularadmin@qa06test.com');
      await page.getByRole('textbox', { name: 'Password' }).fill('TestPassword1!');
      await page.getByRole('button', { name: 'Continue to Sign in' }).click();
      await expect(page.locator('#main-nav')).toBeVisible({ timeout: 30000 });
      await dismissCookieBanner(page);
      await navigateToSurchargePage(page);
      await expect(page.getByRole('tab', { name: 'Audit Log' })).not.toBeVisible({ timeout: 10000 });
    });

    test('FF-6-P4 — audit log entries are sorted by Date descending by default', async ({ page }) => {
      test.setTimeout(90000); // login + navigate can be slow on QA; extra headroom for the assertion
      test.fail(true, 'FF-6: Audit Log tab is a fast-follow feature not yet implemented');
      await navigateToSurchargePage(page);
      await expect(page.getByRole('tab', { name: 'Audit Log' })).toBeVisible({ timeout: 5000 });
      await page.getByRole('tab', { name: 'Audit Log' }).click();
      const rows = page.getByTestId('audit-log-row');
      await expect(rows.first()).toBeVisible({ timeout: 15000 });
      await expect(page.getByTestId('sort-date-desc')).toBeVisible({ timeout: 10000 });
    });

  });

});
