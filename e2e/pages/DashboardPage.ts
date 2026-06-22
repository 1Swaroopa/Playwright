import { Page, Locator, expect } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;

  // Tab headers (.box-header divs — not role=tab)
  readonly noticesTab: Locator;
  readonly expectedTodayTab: Locator;
  readonly goingHomeTodayTab: Locator;
  readonly checkedInTab: Locator;
  readonly unconfirmedTab: Locator;
  readonly requestedTab: Locator;

  // Quick check-in trigger (anchor styled as button)
  readonly quickCheckInButton: Locator;

  // Quick check-in modal
  readonly quickCheckInModal: Locator;
  readonly animalSearchInput: Locator;
  readonly addButton: Locator;
  readonly cancelButton: Locator;

  // Password expiry banner
  readonly passwordExpiryBanner: Locator;

  constructor(page: Page) {
    this.page = page;

    // Tabs are .box-header divs, identified by partial text
    this.noticesTab        = page.locator('.box-header').filter({ hasText: /Notices/ });
    this.expectedTodayTab  = page.locator('.box-header').filter({ hasText: /Expected Today/ });
    this.goingHomeTodayTab = page.locator('.box-header').filter({ hasText: /Going Home Today/ });
    this.checkedInTab      = page.locator('.box-header').filter({ hasText: /Checked-In/ });
    this.unconfirmedTab    = page.locator('.box-header').filter({ hasText: /Unconfirmed/ });
    this.requestedTab      = page.locator('.box-header').filter({ hasText: /Requested/ });

    // Quick Check In is an <a class="btn btn-default btn-block"> inside .well.margin-well
    this.quickCheckInButton = page.locator('.well.margin-well a.btn.btn-default.btn-block').filter({ hasText: 'Quick Check In' });

    // Modal — real ID confirmed from live DOM
    this.quickCheckInModal = page.locator('#quickCheckinModal');
    this.animalSearchInput = page.locator('#animal-selectized');
    // "Add!" is a styled div inside the modal footer
    this.addButton    = this.quickCheckInModal.locator('.modal-footer').getByText('Add!');
    this.cancelButton = this.quickCheckInModal.getByRole('button', { name: 'Cancel' });

    // Password expiry alert banner
    this.passwordExpiryBanner = page.locator('.alert').filter({ hasText: /password will expire/i });
  }

  async goto() {
    await this.page.goto(
      `${process.env.BASE_URL ?? 'https://qa06.gingrapp.com'}/dashboard`,
      { waitUntil: 'networkidle' }
    );
    // Usercentrics cookie-consent element intercepts pointer events even when visually hidden.
    // Remove it so it never blocks clicks during automated tests.
    await this.page.evaluate(() => {
      document.getElementById('usercentrics-root')?.remove();
    });
  }

  async clickTab(tab: 'notices' | 'expected' | 'goingHome' | 'checkedIn' | 'unconfirmed' | 'requested') {
    const map: Record<string, Locator> = {
      notices:     this.noticesTab,
      expected:    this.expectedTodayTab,
      goingHome:   this.goingHomeTodayTab,
      checkedIn:   this.checkedInTab,
      unconfirmed: this.unconfirmedTab,
      requested:   this.requestedTab,
    };
    await map[tab].click();
  }

  /** Returns the content panel that follows a given tab header */
  tabPanel(tab: 'notices' | 'expected' | 'goingHome' | 'checkedIn' | 'unconfirmed' | 'requested'): Locator {
    // Each section is a .row.box; the panel content sits inside the next sibling after .box-header
    const colorMap: Record<string, string> = {
      notices:     'pink-background',
      expected:    'blue-background',
      goingHome:   'sea-blue-background',
      checkedIn:   'green-background',
      unconfirmed: 'purple-background',
      requested:   'red-background',
    };
    return this.page
      .locator(`.box-header.${colorMap[tab]}`)
      .locator('xpath=ancestor::div[contains(@class,"row box")][1]');
  }

  async openQuickCheckIn() {
    await this.quickCheckInButton.click();
    await expect(this.quickCheckInModal).toBeVisible({ timeout: 10000 });
  }

  async searchAnimal(name: string) {
    await expect(this.animalSearchInput).toBeVisible({ timeout: 10000 });
    await this.animalSearchInput.click();
    // pressSequentially fires keystroke events that selectize listens to for live search
    await this.animalSearchInput.pressSequentially(name, { delay: 80 });
  }

  async submitQuickCheckIn() {
    // Selectize dropdown may stay open after selection; force-click Add to bypass the intercept
    await this.addButton.click({ force: true });
  }

  /** Returns all reservation rows visible in a tab panel */
  reservationRows(tab: 'notices' | 'expected' | 'goingHome' | 'checkedIn' | 'unconfirmed' | 'requested'): Locator {
    // TODO: verify exact row selector once QA data is present
    return this.tabPanel(tab).locator('tr.reservation-row, [class*="reservation-item"], tbody tr').filter({ hasNot: this.page.locator('th') });
  }

  /** Employee notes icon button within an appointment card row */
  employeeNotesIcon(petName: string): Locator {
    // TODO: verify selector once data is present — icon lives inside the pet's card
    return this.page.locator('tr, [class*="item"]').filter({ hasText: petName })
      .locator('[class*="employee-note"], [title*="employee" i], [data-testid*="note"]').first();
  }
}
