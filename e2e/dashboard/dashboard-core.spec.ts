import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';

test.use({ storageState: '.auth/user.json' });

test.describe('Dashboard – Core Functionality', () => {

  // Xray: GNGR-29446
  // Confirming a reservation on the Unconfirmed tab should move it to Expected Today
  test('GNGR-29446 - Confirming an Unconfirmed Reservation moves it to Expected Today', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await dashboard.clickTab('unconfirmed');

    const panel = dashboard.tabPanel('unconfirmed');
    await expect(panel).toBeVisible({ timeout: 10000 });

    // Precondition: at least one unconfirmed reservation must exist
    const firstRow = dashboard.reservationRows('unconfirmed').first();
    if (!(await firstRow.isVisible({ timeout: 10000 }).catch(() => false))) {
      test.skip(); // no unconfirmed reservations today on this environment
    }

    // Capture pet name before confirming
    const petName = await firstRow.locator('[class*="pet-name"], td').first().textContent();

    // TODO: verify the Confirm button selector inside a reservation row
    const confirmBtn = firstRow.getByRole('button', { name: /confirm/i });
    await expect(confirmBtn).toBeVisible();
    await confirmBtn.click();

    // Row should disappear from Unconfirmed panel
    await expect(firstRow).toBeHidden({ timeout: 10000 });

    // Pet should now appear in Expected Today tab
    await dashboard.clickTab('expected');
    await expect(
      dashboard.tabPanel('expected').getByText(petName?.trim() ?? '')
    ).toBeVisible({ timeout: 10000 });
  });

  // Xray: GNGR-29966
  // Quick Check In button should open the modal, check in a pet, and NOT throw a 500 on quick_daycare
  test('GNGR-29966 - Quick Check In workflow completes without 500 error', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    // Track any 5xx on the quick_daycare endpoint
    const serverErrors: string[] = [];
    page.on('response', (res) => {
      if (res.url().includes('quick_daycare') && res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    await dashboard.openQuickCheckIn();

    const petName = process.env.TEST_PET_NAME ?? '';
    if (!petName) test.skip(); // requires TEST_PET_NAME in .env

    await dashboard.searchAnimal(petName);

    // Animal appears in the selectize multi-dropdown
    const suggestion = page.locator('.selectize-dropdown.multi .selectize-dropdown-content [data-value]')
      .filter({ hasText: petName }).first();
    await expect(suggestion).toBeVisible({ timeout: 10000 });
    await suggestion.click();

    await dashboard.submitQuickCheckIn();

    // Modal must close (no infinite spinner)
    await expect(dashboard.quickCheckInModal).toBeHidden({ timeout: 20000 });

    // No 500 errors thrown
    expect(serverErrors).toHaveLength(0);

    // Pet appears in Checked-In tab without page refresh
    await dashboard.clickTab('checkedIn');
    await expect(
      dashboard.tabPanel('checkedIn').getByText(petName)
    ).toBeVisible({ timeout: 10000 });
  });

  // Xray: GNGR-29907
  // Dashboard totals must display a valid dollar amount and not be inflated by CVF residual
  test('GNGR-29907 - Dashboard summary totals render a valid dollar figure', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    // The totals widget is the date-picker table in the dashboard header
    const totalsTable = page.locator('table').filter({ hasText: /Expected.*In.*Out.*Overnight.*Total/i });
    await expect(totalsTable).toBeVisible({ timeout: 15000 });

    // "Total" row must be present — locate the tbody row whose first cell is "Total"
    await expect(totalsTable.locator('tbody tr').filter({ hasText: /^Total/ }).first()).toBeVisible();

    // Assert numeric cells in the data row (tbody td) are valid currency or empty
    // Excludes the "View Detail" footer row and header row
    const dataCells = totalsTable.locator('tbody tr:not(:last-child) td');
    const count = await dataCells.count();
    for (let i = 0; i < count; i++) {
      const text = (await dataCells.nth(i).textContent())?.trim() ?? '';
      if (text && text !== 'Total') {
        expect(text).toMatch(/^(\$?[\d,]+\.?\d*)?$/);
      }
    }
  });

  // Xray: GNGR-25522
  // Digital whiteboard checkbox state must persist after a dashboard page refresh
  test('GNGR-25522 - Digital whiteboard checkbox state is retained after page refresh', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await dashboard.clickTab('checkedIn');
    const panel = dashboard.tabPanel('checkedIn');

    // TODO: verify exact checkbox selector — appears in quick-checkout area per ticket description
    const checkbox = panel.getByRole('checkbox', { name: /digital whiteboard/i }).first();

    if (!(await checkbox.isVisible())) {
      test.skip(); // checkbox only shown when checked-in pets exist
    }

    const stateBefore = await checkbox.isChecked();
    await checkbox.click();
    const stateAfter = await checkbox.isChecked();
    expect(stateAfter).toBe(!stateBefore);

    await page.reload({ waitUntil: 'networkidle' });

    await dashboard.clickTab('checkedIn');
    await expect(panel.getByRole('checkbox', { name: /digital whiteboard/i }).first())
      .toBeChecked({ checked: stateAfter });
  });

  // Xray: GNGR-29444
  // Password expiry banner must use singular "day" when expiry is 1 day away (not "1 days")
  test('GNGR-29444 - Password expiry banner uses singular "day" not "days"', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    const banner = dashboard.passwordExpiryBanner;

    if (!(await banner.isVisible())) {
      // Banner only appears when expiry is imminent; skip if not set up
      test.skip();
    }

    const text = await banner.textContent() ?? '';

    // Must NOT say "1 days"
    expect(text).not.toMatch(/expire in 1 days/i);

    // Must say "1 day" without a trailing 's', or use "(s)" notation
    expect(text).toMatch(/expire in \d+ day(?!s)|expire in \d+ day\(s\)/i);
  });

});
