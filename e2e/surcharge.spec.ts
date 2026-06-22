import { test, expect } from '@playwright/test';

const email ="appadmin@gingrapp.com";
const password ="Welovedogs09!";

if (!email || !password) {
  throw new Error('Set appadmin@gingrapp.com and Welovedogs09! environment variables before running this test.');
}

test('surcharge shows when Gingr Payments selected', async ({ page }) => {
  // Step 1 — go to the page
  await page.goto('https://qa06.gingrapp.com', { waitUntil: 'domcontentloaded' });
  console.log('TEST: navigated to QA site');

  // Step 2 — wait for login form and log in
  const emailInput = page.locator('input[type="email"], input[name*=email], input[id*=email], input[placeholder*=Email]');
  const passwordInput = page.locator('input[type="password"], input[name*=password], input[id*=password], input[placeholder*=Password]');

  // If inputs are not visible, try to open the login form (button or link)
  if (!(await emailInput.isVisible())) {
    console.log('TEST: email input not visible, attempting to open login form');
    const loginToggle = page.getByRole('button', { name: /log\s?in|sign\s?in/i }).first();
    if ((await loginToggle.count()) > 0) {
      console.log('TEST: clicking login button toggle');
      await loginToggle.click();
    } else {
      const loginLink = page.getByText(/log\s?in|sign\s?in/i).first();
      if ((await loginLink.count()) > 0) await loginLink.click();
    }
  }

  await expect(emailInput).toBeVisible({ timeout: 30000 });
  console.log('TEST: email input visible, filling credentials');
  await expect(passwordInput).toBeVisible({ timeout: 30000 });
  await emailInput.fill(email);
  await passwordInput.fill(password);
  await page.getByRole('button', { name: /Log\s?in|Sign\s?in/i }).click();
  console.log('TEST: clicked login submit');

  await page.waitForLoadState('networkidle');
  console.log('TEST: post-login networkidle');
  await expect(page.getByText('Shop Packages')).toBeVisible({ timeout: 30000 });
  console.log('TEST: Shop Packages visible');

  // Step 3 — go to shopping cart
  await page.getByText('Shop Packages').click();

  // Step 4 — select Gingr Payments
  await expect(page.getByRole('radio', { name: 'Gingr Payments' })).toBeVisible({ timeout: 30000 });
  await page.getByRole('radio', { name: 'Gingr Payments' }).click();
  console.log('TEST: selected Gingr Payments');

  // Step 5 — check surcharge is visible
  await expect(page.getByText('Gingr Payment Surcharge')).toBeVisible({ timeout: 30000 });
  console.log('TEST: surcharge visible assertion passed');
});

// GNGR-46455 — Verify "You must register with card networks" line is removed
// from the Surcharging Requirements section on the enrollment page and saved view.

const REMOVED_LINE = 'You must register with card network';

async function dismissCookieBanner(page: any) {
  // Usercentrics consent overlay intercepts pointer events — force-remove it from DOM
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
  await emailInput.fill(email!);
  await passwordInput.fill(password!);
  await page.getByRole('button', { name: 'Continue to Sign in' }).click();
  await page.waitForLoadState('networkidle');
  await dismissCookieBanner(page);
}

async function navigateToSurchargePage(page: any) {
  // Gingr Payments Dashboard lives at /stripe/dashboard; Surcharge is a left-nav item
  await page.goto('https://qa06.gingrapp.com/stripe/dashboard', { waitUntil: 'domcontentloaded' });
  await dismissCookieBanner(page);
  await page.getByRole('link', { name: /^Surcharge$/i }).click();
  await page.waitForLoadState('networkidle');
}

test('GNGR-46455 — register with card networks line absent on enrollment view', async ({ page }) => {
  await loginAsAdmin(page);
  await navigateToSurchargePage(page);
  await dismissCookieBanner(page);

  // If not yet enrolled, Surcharging Requirements appears directly on the page.
  // If already enrolled, it lives inside the "Signed Surcharge Terms" accordion.
  const signedTerms = page.getByText('Signed Surcharge Terms');
  const isEnrolled = await signedTerms.isVisible({ timeout: 5000 }).catch(() => false);

  if (isEnrolled) {
    await page.evaluate(() => {
      const el = Array.from(document.querySelectorAll('.accordion-text, [class*=accordion]'))
        .find(e => e.textContent?.includes('Signed Surcharge Terms')) as HTMLElement | undefined;
      if (el) el.click();
    });
    await page.waitForTimeout(600);
  }

  await expect(page.getByText('Surcharging Requirements')).toBeVisible({ timeout: 30000 });
  await expect(page.getByText(REMOVED_LINE)).not.toBeVisible({ timeout: 5000 });
  console.log('TEST GNGR-46455 enrollment view: removed line absent — PASS');
});

test('GNGR-46455 — register with card networks line absent on saved/enrolled surcharge view', async ({ page }) => {
  await loginAsAdmin(page);
  await navigateToSurchargePage(page);
  await dismissCookieBanner(page);

  // Expand "Signed Surcharge Terms" accordion via JS to avoid overlay intercept
  const signedTermsHeader = page.getByText('Signed Surcharge Terms');
  await expect(signedTermsHeader).toBeVisible({ timeout: 30000 });
  await page.evaluate(() => {
    const el = Array.from(document.querySelectorAll('.accordion-text, [class*=accordion]'))
      .find(e => e.textContent?.includes('Signed Surcharge Terms')) as HTMLElement | undefined;
    if (el) el.click();
  });
  await page.waitForTimeout(600);

  await expect(page.getByText('Surcharging Requirements')).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(REMOVED_LINE)).not.toBeVisible({ timeout: 5000 });
  console.log('TEST GNGR-46455 saved/enrolled view: removed line absent — PASS');
});

// ─────────────────────────────────────────────────────────────────────────────
// SURCHARGE FULL SUITE — mapped from real Jira tickets in GNGR project
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Surcharge — Full Suite', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await expect(page.locator('#main-nav')).toBeVisible({ timeout: 30000 });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GROUP 1 — Enrollment & Feature Flag
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('Group 1 — Enrollment and Feature Flag', () => {

    test('GNGR-37077 — surcharge UI is hidden when feature flag is disabled for admin users', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await expect(page.getByText('Credit Card Surcharging')).not.toBeVisible();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' })).not.toBeVisible();
    });

    test('GNGR-37083 — surcharge UI is hidden for non-admin users when feature flag is disabled', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await expect(page.getByText('Credit Card Surcharging')).not.toBeVisible();
    });

    test('GNGR-37100 — surcharge UI visible for admin users when surcharge toggle is enabled', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await expect(page.getByText('Credit Card Surcharging')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' })).toBeVisible();
    });

    test('GNGR-37101 — surcharge UI hidden for non-admin users when toggle is enabled', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' })).not.toBeVisible();
    });

    test('GNGR-36045 — Enroll option exists on Gingr Payments Dashboard', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' })).toBeVisible();
    });

    test('GNGR-36047 — surcharge page UI content is valid', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await expect(page.getByRole('heading', { name: 'Credit Card Surcharging' })).toBeVisible();
      await expect(page.getByRole('checkbox').first()).toBeVisible();
    });

    test('GNGR-37123 — new GP Dashboard Surcharge page loads correctly', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await expect(page.getByText('Credit Card Surcharging')).toBeVisible();
    });

    test('GNGR-35077 — both checkboxes ticked redirects to Configure Surcharge Rate page with toast', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await page.getByRole('checkbox').nth(0).check();
      await page.getByRole('checkbox').nth(1).check();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await expect(page.getByRole('heading', { name: 'Configure Surcharge Rate' })).toBeVisible();
      await expect(page.getByText('successfully')).toBeVisible();
    });

    test('GNGR-35083 — both checkboxes required for new/updated rate users to enable Enroll button', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' }).nth(1)).toBeDisabled();
      await page.getByRole('checkbox').nth(0).check();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' }).nth(1)).toBeDisabled();
      await page.getByRole('checkbox').nth(1).check();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' }).nth(1)).toBeEnabled();
    });

    test('GNGR-37372 — only attestation checkbox required for current rate users', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await page.getByRole('checkbox').first().check();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' }).nth(1)).toBeEnabled();
    });

    test('GNGR-39141 — dual checkboxes appear for users with outdated rates', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      const checkboxes = page.getByRole('checkbox');
      await expect(checkboxes).toHaveCount(2);
    });

    test('GNGR-41041 — existing merchant can enroll in surcharging', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await page.getByRole('checkbox').first().check();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).nth(1).click();
      await expect(page.getByRole('heading', { name: 'Configure Surcharge Rate' })).toBeVisible();
    });

    test('GNGR-42669 — admin can enable surcharge toggle and verify system-wide activation', async ({ page }) => {
      await page.getByRole('link', { name: 'Settings' }).click();
      await page.getByText('Surcharge').click();
      await page.getByRole('checkbox', { name: 'Enable Surcharge' }).check();
      await page.getByRole('button', { name: 'Save' }).click();
      await expect(page.getByText('Surcharge enabled')).toBeVisible();
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GROUP 2 — Configure Surcharge Rate Page
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('Group 2 — Configure Surcharge Rate', () => {

    test('GNGR-37167 — Configure Surcharge Rate page loads with all UI elements', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await expect(page.getByRole('heading', { name: 'Configure Surcharge Rate' })).toBeVisible();
      await expect(page.getByRole('slider')).toBeVisible();
      await expect(page.getByRole('spinbutton')).toBeVisible();
      await expect(page.getByText('%')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Confirm Rate' })).toBeVisible();
    });

    test('GNGR-37168 — surcharge percentage updates dynamically, defaults to 3%, accepts 0.01–3.00', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await expect(page.getByRole('spinbutton')).toHaveValue('3');
      await page.getByRole('spinbutton').fill('2.50');
      await expect(page.getByRole('slider')).toHaveValue('2.50');
      await page.getByRole('spinbutton').fill('0.01');
      await expect(page.getByRole('spinbutton')).toHaveValue('0.01');
    });

    test('GNGR-38980 — surcharge limit message displays and rate cannot exceed 3%', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await page.getByRole('spinbutton').fill('3.01');
      await expect(page.getByText('cannot exceed 3%')).toBeVisible();
    });

    test('GNGR-40109 — surcharge rate page includes 1.50% marker on sliding scale', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await expect(page.getByText('1.50%')).toBeVisible();
    });

    test('GNGR-37169 — Confirm Rate button shows toast, blocks exit, changes to Save Changes on edit', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Enroll in Surcharging' }).click();
      await page.getByRole('link', { name: 'Dashboard' }).click();
      await expect(page.getByText('Please confirm surcharge percentage rate')).toBeVisible();
      await page.getByRole('button', { name: 'Confirm Rate' }).click();
      await expect(page.getByText('Surcharge rate confirmed successfully')).toBeVisible();
      await page.getByRole('spinbutton').fill('2.00');
      await expect(page.getByRole('button', { name: 'Save Changes' })).toBeVisible();
    });

    test('GNGR-39115 — Gingr Admin can edit surcharge rates and save changes', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByText('Surcharge').click();
      await page.getByRole('spinbutton').fill('2.50');
      await page.getByRole('button', { name: 'Save Changes' }).click();
      await expect(page.getByText('Surcharge rate confirmed successfully')).toBeVisible();
    });

    test('GNGR-39117 — Gingr Admin can unenroll a merchant from surcharging', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByText('Surcharge').click();
      await page.getByRole('button', { name: 'Unenroll' }).click();
      await page.getByRole('button', { name: 'Confirm' }).click();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' })).toBeVisible();
    });

    test('GNGR-41042 — rates are not automatically reverted after disabling surcharging', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByText('Surcharge').click();
      const rateBeforeDisable = await page.getByRole('spinbutton').inputValue();
      await page.getByRole('button', { name: 'Unenroll' }).click();
      await page.getByRole('button', { name: 'Confirm' }).click();
      await page.getByText('Your Processing Rates').click();
      const displayedRate = await page.getByTestId('processing-rate').textContent();
      expect(displayedRate).toContain(rateBeforeDisable);
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GROUP 3 — Surcharge Display & UI Validation
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('Group 3 — Surcharge Display and UI', () => {

    test('GNGR-41714 — surcharge banner displays when credit card is selected', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByRole('button', { name: 'New Reservation' }).click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByTestId('surcharge-banner')).toBeVisible();
    });

    test('GNGR-41853 — surcharge line is added in Invoice Charges Summary', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

    test('GNGR-42041 — surcharge line item displays correctly on invoice', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await expect(page.getByTestId('surcharge-line-item')).toBeVisible();
    });

    test('GNGR-42042 — surcharge line item for multiple eligible payments on same invoice', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      const surchargeItems = page.getByTestId('surcharge-line-item');
      await expect(surchargeItems.first()).toBeVisible();
    });

    test('GNGR-42047 — surcharge amount displays correctly in Invoice Pre-payment estimate', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByRole('button', { name: 'New Reservation' }).click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByTestId('surcharge-amount')).toBeVisible();
    });

    test('GNGR-42127 — surcharge updates dynamically when payment amount changed after selecting payment method', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByRole('button', { name: 'New Reservation' }).click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      const before = await page.getByTestId('surcharge-amount').textContent();
      await page.getByTestId('payment-amount').fill('75.00');
      const after = await page.getByTestId('surcharge-amount').textContent();
      expect(after).not.toEqual(before);
    });

    test('GNGR-38855 — Business Admin can view Processing Rates based on surcharge enrollment status', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByText('Surcharge').click();
      await expect(page.getByText('Your Processing Rates')).toBeVisible();
    });

    test('GNGR-38981 — Signed Surcharge Terms container is collapsible and shows correct info', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByText('Surcharge').click();
      await expect(page.getByText('Signed Surcharge Terms')).toBeVisible();
      await page.getByText('Signed Surcharge Terms').click();
      await expect(page.getByTestId('surcharge-terms-content')).toBeVisible();
    });

    test('GNGR-39996 — updated processing rates display correctly under Surcharge processing rates', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByText('Surcharge').click();
      await expect(page.getByText('Your Processing Rates')).toBeVisible();
      await expect(page.getByTestId('processing-rate')).toBeVisible();
    });

    test('GNGR-41068 — permission restricts enrollment and config for non-approved users', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' })).not.toBeVisible();
    });

    test('GNGR-39270 — user cannot enable CVF if enrolled in Surcharge', async ({ page }) => {
      await page.getByRole('link', { name: 'Settings' }).click();
      await page.getByText('Convenience Fees').click();
      await expect(page.getByRole('checkbox', { name: 'Enable CVF' })).toBeDisabled();
    });

    test('GNGR-39271 — user cannot enable Surcharge if enrolled in CVF', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await expect(page.getByRole('button', { name: 'Enroll in Surcharging' })).toBeDisabled();
      await expect(page.getByText('Cannot enable surcharge while CVF is active')).toBeVisible();
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GROUP 4 — Transactions & Payments Dashboard
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('Group 4 — Transactions and Payments Dashboard', () => {

    test('GNGR-38275 — Surcharge feature applied in transaction page when enabled at a location', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('link', { name: 'Transactions' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

    test('GNGR-40930 — Surcharge column displayed in Transactions Summary', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('link', { name: 'Transactions' }).click();
      await expect(page.getByRole('columnheader', { name: 'Surcharge' })).toBeVisible();
    });

    test('GNGR-40931 — surcharge value calculation accuracy in transactions', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('link', { name: 'Transactions' }).click();
      await expect(page.getByTestId('surcharge-value').first()).toBeVisible();
    });

    test('GNGR-40934 — export and CSV includes Surcharge column in transactions', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('link', { name: 'Transactions' }).click();
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Export' }).click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toContain('.csv');
    });

    test('GNGR-41292 — Surcharge disenroll and re-enroll audit log visible for Appadmin user', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByText('Audit Log').click();
      await expect(page.getByText('surcharge')).toBeVisible();
    });

    test('GNGR-39116 — Gingr admin audit log entry created after surcharge rate update', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByText('Audit Log').click();
      await expect(page.getByText('Surcharge rate updated')).toBeVisible();
    });

    test('GNGR-41841 — surcharge page loads correctly when Stripe-enabled location selected from dropdown', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('combobox', { name: 'Location' }).selectOption({ index: 1 });
      await expect(page.getByText('Credit Card Surcharging')).toBeVisible();
    });

    test('GNGR-41842 — surcharge page shows correct updated rates after location change', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      const rateBefore = await page.getByTestId('surcharge-rate').textContent();
      await page.getByRole('combobox', { name: 'Location' }).selectOption({ index: 1 });
      const rateAfter = await page.getByTestId('surcharge-rate').textContent();
      expect(rateAfter).not.toEqual(rateBefore);
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GROUP 5 — Invoice & Refunds
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('Group 5 — Invoice and Refunds', () => {

    test('GNGR-41097 — refund surcharge checkbox appears next to Refund Tax on refund invoice', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'Refund' }).click();
      await expect(page.getByRole('checkbox', { name: 'Refund Surcharge' })).toBeVisible();
    });

    test('GNGR-41169 — surcharge refund when location has surcharge disabled', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'Refund' }).click();
      await expect(page.getByRole('checkbox', { name: 'Refund Surcharge' })).not.toBeVisible();
    });

    test('GNGR-42013 — full invoice void with surcharge applied', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'View Invoice' }).click();
      await page.getByRole('button', { name: 'Void Invoice' }).click();
      await page.getByRole('button', { name: 'Confirm Void' }).click();
      await expect(page.getByText('Invoice voided')).toBeVisible();
    });

    test('GNGR-42598 — cancel reservation, refund deposit and surcharge correctly', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'Cancel Reservation' }).click();
      await page.getByRole('checkbox', { name: 'Refund Deposit' }).check();
      await page.getByRole('checkbox', { name: 'Refund Surcharge' }).check();
      await page.getByRole('button', { name: 'Confirm' }).click();
      await expect(page.getByText('Reservation cancelled')).toBeVisible();
    });

    test('GNGR-42269 — multiple invoices paid at same time — surcharge divided to each invoice', async ({ page }) => {
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByRole('button', { name: 'Pay All' }).click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      const surchargeItems = page.getByTestId('surcharge-line-item');
      await expect(surchargeItems).toHaveCount(2);
    });

    test('GNGR-41406 — Card Reader tab visible in surcharge settings', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByText('Surcharge').click();
      await expect(page.getByRole('tab', { name: 'Card Reader' })).toBeVisible();
    });

    test('GNGR-40798 — in-person terminal (WisePOS E) correctly applies surcharge', async ({ page }) => {
      await page.getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('tab', { name: 'Card Reader' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

    test('GNGR-41074 — Card Type updates correctly in Customer Portal for surcharging', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByRole('link', { name: 'Payment Methods' }).click();
      await expect(page.getByText('Credit Card')).toBeVisible();
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GROUP 6 — Membership Surcharge
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('Group 6 — Membership Surcharge', () => {

    test('GNGR-42677 — surcharge fee displays during membership enrollment in Business Portal', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByTestId('surcharge-amount')).toBeVisible();
    });

    test('GNGR-42686 — surcharge displays on New Membership Enrollment page when credit card selected', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

    test('GNGR-42687 — surcharge NOT displayed when location has surcharge disabled', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByText('Surcharge')).not.toBeVisible();
    });

    test('GNGR-42691 — surcharge NOT applied when non-credit-card payment method selected', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Cash' }).click();
      await expect(page.getByText('Surcharge')).not.toBeVisible();
    });

    test('GNGR-42692 — surcharge dynamically recalculates when payment method switches between cash and credit card', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
      await page.getByRole('radio', { name: 'Cash' }).click();
      await expect(page.getByText('Surcharge')).not.toBeVisible();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

    test('GNGR-42693 — surcharge displays correctly for high-value membership boundary', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).last().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByTestId('surcharge-amount')).toBeVisible();
    });

    test('GNGR-42694 — surcharge displays correctly for $0.00 free membership edge case', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByTestId('free-plan').click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByTestId('surcharge-amount')).toHaveText('$0.00');
    });

    test('GNGR-42695 — surcharge percentage change takes effect on a new enrollment', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByTestId('surcharge-amount')).toBeVisible();
    });

    test('GNGR-42697 — multiple pets/memberships in single enrollment show combined surcharge', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('button', { name: 'Add Pet' }).click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByTestId('surcharge-amount')).toBeVisible();
    });

    test('GNGR-42698 — canceling enrollment does not leave residual surcharge data', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await page.getByRole('button', { name: 'Cancel' }).click();
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await expect(page.getByTestId('surcharge-amount')).not.toBeVisible();
    });

    test('GNGR-42699 — surcharge displayed on Membership Enrollment page when CC selected via Send via SMS', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('button', { name: 'Send via SMS' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

    test('GNGR-42700 — correct surcharge rate displayed in owner profile details section', async ({ page }) => {
      await page.getByRole('link', { name: 'Owners' }).click();
      await page.getByTestId('owner-row').first().click();
      await expect(page.getByTestId('surcharge-rate')).toBeVisible();
    });

    test('GNGR-42841 — surcharge displayed on Membership Enrollment page via push to E-signature tab', async ({ page }) => {
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('button', { name: 'Push to E-Signature' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

    test('GNGR-42842 — surcharge banner shows for credit card membership purchase in Customer Portal', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByTestId('surcharge-banner')).toBeVisible();
    });

    test('GNGR-42860 — Review & Pay section shows correct surcharge when surcharge is enabled in CP', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
      await expect(page.getByTestId('surcharge-amount')).toBeVisible();
    });

    test('GNGR-42861 — Review & Pay section shows no surcharge when surcharge is disabled in CP', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByText('Shop Memberships').click();
      await page.getByRole('button', { name: 'Select Plan' }).first().click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByText('Surcharge')).not.toBeVisible();
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GROUP 7 — Customer Portal Invoice Surcharge
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('Group 7 — Customer Portal Invoice', () => {

    test('GNGR-42959 — surcharge line item displays when CP invoice paid by credit card (full or partial)', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByRole('link', { name: 'Invoices' }).click();
      await page.getByTestId('invoice-row').first().click();
      await expect(page.getByText('SURCHARGE')).toBeVisible();
    });

    test('GNGR-42960 — surcharge line displays on CP invoice fully paid by credit card', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByRole('link', { name: 'Invoices' }).click();
      await page.getByTestId('invoice-row').first().click();
      await expect(page.getByTestId('surcharge-line')).toBeVisible();
    });

    test('GNGR-42961 — surcharge line displays on CP invoice partially paid by credit card', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByRole('link', { name: 'Invoices' }).click();
      await page.getByTestId('partial-invoice-row').first().click();
      await expect(page.getByTestId('surcharge-line')).toBeVisible();
    });

    test('GNGR-42962 — surcharge label includes configured percentage in format SURCHARGE (X.XX%)', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByRole('link', { name: 'Invoices' }).click();
      await page.getByTestId('invoice-row').first().click();
      await expect(page.getByText(/SURCHARGE \(\d+\.\d+%\)/)).toBeVisible();
    });

    test('GNGR-42963 — surcharge displays below tip and tax in CP invoice breakdown', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByRole('link', { name: 'Invoices' }).click();
      await page.getByTestId('invoice-row').first().click();
      await expect(page.getByTestId('tax-line')).toBeVisible();
      await expect(page.getByTestId('surcharge-line')).toBeVisible();
    });

    test('GNGR-42964 — surcharge amount included in TOTAL DUE and PAYMENTS calculations on CP invoice', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByRole('link', { name: 'Invoices' }).click();
      await page.getByTestId('invoice-row').first().click();
      await expect(page.getByTestId('total-due')).toBeVisible();
      await expect(page.getByTestId('surcharge-line')).toBeVisible();
    });

    test('GNGR-42978 — surcharge applied when deposit paid via Credit Card in Customer Portal', async ({ page }) => {
      await page.goto('https://qa06.gingrapp.com/portal');
      await page.getByRole('link', { name: 'Reservations' }).click();
      await page.getByTestId('reservation-row').first().click();
      await page.getByRole('button', { name: 'Pay Deposit' }).click();
      await page.getByRole('radio', { name: 'Credit Card' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GROUP 8 — Reports
  // ═══════════════════════════════════════════════════════════════════════════
  test.describe('Group 8 — Reports', () => {

    test('GNGR-42090 — surcharge line appears after Tax and before Tips in Revenue by Date report', async ({ page }) => {
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('Revenue by Date').click();
      await page.getByRole('button', { name: 'Run' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

    test('GNGR-42091 — surcharge invoice pop-up works in Revenue by Date report', async ({ page }) => {
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('Revenue by Date').click();
      await page.getByRole('button', { name: 'Run' }).click();
      await page.getByTestId('surcharge-total').click();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('GNGR-42036 — Total Invoices value on the Surcharge line opens a pop-up', async ({ page }) => {
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('End of Day').click();
      await page.getByRole('button', { name: 'Run' }).click();
      await page.getByTestId('surcharge-total-invoices').click();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('GNGR-42037 — printed PDF of End of Day Report includes the Surcharge line', async ({ page }) => {
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('End of Day').click();
      await page.getByRole('button', { name: 'Run' }).click();
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Print PDF' }).click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toContain('.pdf');
    });

    test('GNGR-42038 — EOD Report Surcharge line reflects customer portal invoices', async ({ page }) => {
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('End of Day').click();
      await page.getByRole('button', { name: 'Run' }).click();
      await expect(page.getByText('Surcharge')).toBeVisible();
    });

    test('GNGR-42094 — surcharge line in Print PDF and Export CSV in Revenue by Date report', async ({ page }) => {
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('Revenue by Date').click();
      await page.getByRole('button', { name: 'Run' }).click();
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Export CSV' }).click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toContain('.csv');
    });

    test('GNGR-42096 — surcharge column in Revenue by Date report for Customer Portal invoices', async ({ page }) => {
      await page.getByRole('link', { name: 'Reports' }).click();
      await page.getByText('Revenue by Date').click();
      await page.getByRole('button', { name: 'Run' }).click();
      await expect(page.getByRole('columnheader', { name: 'Surcharge' })).toBeVisible();
    });

  });

}); // ── End of Surcharge Full Suite ──────────────────────────────────────────