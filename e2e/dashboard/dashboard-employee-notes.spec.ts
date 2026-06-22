import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';

test.use({ storageState: '.auth/user.json' });

type DashTab = 'expected' | 'checkedIn' | 'goingHome' | 'unconfirmed' | 'requested';
const TABS: DashTab[] = ['expected', 'checkedIn', 'goingHome', 'unconfirmed', 'requested'];

/**
 * Opens the Employee Notes modal for the first pet visible on the given tab.
 * Returns the pet name, or skips the test if the tab is empty.
 */
async function openNotesForFirstPet(dashboard: DashboardPage, tab: DashTab): Promise<string> {
  await dashboard.goto();
  await dashboard.clickTab(tab);

  const panel = dashboard.tabPanel(tab);
  const firstRow = dashboard.reservationRows(tab).first();

  if (!(await firstRow.isVisible({ timeout: 8000 }).catch(() => false))) {
    test.skip(); // no data on this tab today
  }

  const petNameRaw = await firstRow.locator('[class*="pet-name"], td').first().textContent();
  const petName = petNameRaw?.trim() ?? '';

  await dashboard.employeeNotesIcon(petName).click();

  // Modal or flyout should appear
  // TODO: verify exact modal/drawer selector for employee notes
  await expect(
    dashboard.page.locator('.modal, [class*="employee-note-modal"], [class*="notes-drawer"]').first()
  ).toBeVisible({ timeout: 10000 });

  return petName;
}

test.describe('Dashboard – Owner Employee Notes (GNGR-38929)', () => {

  for (const tab of TABS) {

    // Xray: GNGR-38929 — Add Owner Note via notes icon on each dashboard tab
    test(`GNGR-38929 - Add Owner Note on "${tab}" tab`, async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await openNotesForFirstPet(dashboard, tab);

      // Switch to Owner Notes sub-tab inside the modal
      // TODO: verify exact sub-tab label
      await page.getByRole('tab', { name: /owner notes/i })
        .or(page.getByText(/owner notes/i).first())
        .click();

      const noteType = process.env.TEST_OWNER_NOTE_TYPE ?? 'General';
      const noteText = `Owner note ${Date.now()}`;

      // Select note type
      await page.getByRole('combobox').or(page.locator('select[name*="type"], select[id*="type"]'))
        .first().selectOption({ label: noteType });

      // Fill note body
      await page.getByRole('textbox').filter({ hasText: '' }).last().fill(noteText);

      // Save
      await page.getByRole('button', { name: /save|add/i }).click();

      // Note appears in the list
      await expect(page.getByText(noteText)).toBeVisible({ timeout: 10000 });
      await expect(page.getByText(noteType)).toBeVisible();
    });

    // Xray: GNGR-38929 — Edit Owner Note must NOT reset note type to ID 1
    test(`GNGR-38929 - Edit Owner Note preserves Note Type on "${tab}" tab`, async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await openNotesForFirstPet(dashboard, tab);

      await page.getByRole('tab', { name: /owner notes/i })
        .or(page.getByText(/owner notes/i).first())
        .click();

      // Precondition: at least one note must exist
      // TODO: verify exact row/cell selector in the notes list
      const noteRows = page.locator('table tbody tr, [class*="note-row"]');
      if (!(await noteRows.first().isVisible({ timeout: 8000 }).catch(() => false))) {
        test.skip();
      }

      const firstNoteRow = noteRows.first();
      // Capture the current note type label before editing
      const noteTypeBefore = await firstNoteRow.locator('td').nth(1).textContent(); // TODO: verify column index

      // Click edit on this note
      await firstNoteRow.getByRole('button', { name: /edit/i })
        .or(firstNoteRow.locator('[class*="edit"], [title*="edit" i]').first())
        .click();

      // Change ONLY the body text — do NOT touch the note type dropdown
      const bodyField = page.getByRole('textbox').filter({ hasText: '' }).last();
      await bodyField.fill(`Edited ${Date.now()}`);
      await page.getByRole('button', { name: /save|update/i }).click();

      // Note type must be unchanged
      await expect(noteRows.first().locator('td').nth(1))
        .toHaveText(noteTypeBefore?.trim() ?? '', { timeout: 10000 });
    });
  }

});

test.describe('Dashboard – Animal Employee Notes (GNGR-38928)', () => {

  for (const tab of TABS) {

    // Xray: GNGR-38928 — Add Animal Note via notes icon on each dashboard tab
    test(`GNGR-38928 - Add Animal Note on "${tab}" tab`, async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await openNotesForFirstPet(dashboard, tab);

      await page.getByRole('tab', { name: /animal notes/i })
        .or(page.getByText(/animal notes/i).first())
        .click();

      const noteType = process.env.TEST_ANIMAL_NOTE_TYPE ?? 'General';
      const noteText = `Animal note ${Date.now()}`;

      await page.getByRole('combobox').or(page.locator('select[name*="type"], select[id*="type"]'))
        .first().selectOption({ label: noteType });

      await page.getByRole('textbox').filter({ hasText: '' }).last().fill(noteText);

      await page.getByRole('button', { name: /save|add/i }).click();

      await expect(page.getByText(noteText)).toBeVisible({ timeout: 10000 });
      await expect(page.getByText(noteType)).toBeVisible();
    });

    // Xray: GNGR-38928 — Edit Animal Note must NOT reset note type to ID 1
    test(`GNGR-38928 - Edit Animal Note preserves Note Type on "${tab}" tab`, async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await openNotesForFirstPet(dashboard, tab);

      await page.getByRole('tab', { name: /animal notes/i })
        .or(page.getByText(/animal notes/i).first())
        .click();

      const noteRows = page.locator('table tbody tr, [class*="note-row"]');
      if (!(await noteRows.first().isVisible({ timeout: 8000 }).catch(() => false))) {
        test.skip();
      }

      const firstNoteRow = noteRows.first();
      const noteTypeBefore = await firstNoteRow.locator('td').nth(1).textContent(); // TODO: verify column index

      await firstNoteRow.getByRole('button', { name: /edit/i })
        .or(firstNoteRow.locator('[class*="edit"], [title*="edit" i]').first())
        .click();

      await page.getByRole('textbox').filter({ hasText: '' }).last().fill(`Edited ${Date.now()}`);
      await page.getByRole('button', { name: /save|update/i }).click();

      await expect(noteRows.first().locator('td').nth(1))
        .toHaveText(noteTypeBefore?.trim() ?? '', { timeout: 10000 });
    });
  }

});
