import { expect, Page, Locator } from '@playwright/test';
import { test } from '../shared/fixtures';
import { ManageHotelsPage } from '../../../pages/BackOfficePages/ManageHotels/ManageHotelsPage';
import { step } from '../../shared/step-logger';

/**
 * Opens the Edit dialog for the first listed hotel.
 *
 * Throws if the list has no Edit control or the dialog never renders. It previously returned a
 * boolean instead, and every caller did `if (!canEdit) return;` — so an admin page that failed to
 * render its action buttons produced eight PASSING tests that had validated nothing at all.
 */
async function openEditForm(page: Page, manageHotelsPage: ManageHotelsPage): Promise<void> {
    await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
    await expect(manageHotelsPage.hotelTable).toBeVisible();

    const editButtons = manageHotelsPage.getEditButtons();
    // Waiting for the first Edit button IS the "table controls have rendered" signal — the
    // previous fixed 1500ms sleep could read the loading skeleton as "no edit buttons exist".
    await expect(editButtons.first()).toBeVisible({ timeout: 20000 });
    await editButtons.first().click();

    const dialog = manageHotelsPage.getEditDialogContainer();
    await expect(dialog).toBeVisible();

    // The dialog opens in a loading state before the hotel's fields render.
    await expect(dialog.getByText(/Loading hotel information/i)).toBeHidden({ timeout: 20000 });
    await expect(
        manageHotelsPage.getEditDialogHeading().or(manageHotelsPage.getEditHotelNameInput()).first(),
    ).toBeVisible({ timeout: 20000 });
}

/** A labelled input inside the open Edit dialog. The caller asserts it is present. */
function getDialogInputByLabel(manageHotelsPage: ManageHotelsPage, labelRegex: RegExp): Locator {
    return manageHotelsPage.getEditDialogContainer().getByLabel(labelRegex).first();
}

/**
 * Asserts that an attempted save was rejected.
 *
 * This app's documented pattern (see CLAUDE.md) is to fail SILENTLY — no error banner, no disabled
 * button — so the observable evidence that a save was blocked is that the dialog is still open.
 *
 * These checks previously read `expect(saveDisabled || hasError || <input still invalid>)`, whose
 * final disjunct restated the value the test had just typed in — e.g. after filling
 * 'invalid-email-format', `!value.includes('@')` is necessarily true. Those assertions were
 * tautologies and could not fail, whatever the app did.
 */
async function expectSaveWasBlocked(manageHotelsPage: ManageHotelsPage): Promise<void> {
    await expect(manageHotelsPage.getEditDialogContainer()).toBeVisible();
}

test.describe('Manage Hotels - Edit Validation Tests', () => {

    // ========== TC_NO_0303 =====================
    // TC_NO_0303 = Verify Edit action opens editable hotel form with key fields
    // Priority   = High
    // =========================================
    test('TC_NO_0303: Verify Edit action opens editable hotel form with key fields', async ({ page, manageHotelsPage }) => {
        await step('Open edit form from first available row', async () => {
            await openEditForm(page, manageHotelsPage);
        });

        await step('Verify the form exposes the hotel\'s editable fields', async () => {
            await expect(manageHotelsPage.getEditHotelNameInput()).toBeVisible();
            await expect(manageHotelsPage.getEditCityInput()).toBeVisible();
        });
    });

    // ========== TC_NO_0304 =====================
    // TC_NO_0304 = Verify Edit Hotel enforces mandatory field validation before update
    // Priority   = High
    // =========================================
    test('TC_NO_0304: Verify Edit Hotel enforces mandatory field validation before update', async ({ page, manageHotelsPage }) => {
        await step('Open edit form from first available row', async () => {
            await openEditForm(page, manageHotelsPage);
        });

        await step('Clear Hotel Name and verify the save is rejected', async () => {
            const hotelNameInput = manageHotelsPage.getEditHotelNameInput();
            await expect(hotelNameInput).toBeVisible();

            await hotelNameInput.clear();
            await manageHotelsPage.getEditSaveButton().click();

            await expectSaveWasBlocked(manageHotelsPage);
            await expect(hotelNameInput).toHaveValue('');
        });
    });

    // ========== TC_NO_0305 =====================
    // TC_NO_0305 = Verify Edit Hotel Name field accepts valid updates and enforces length cap
    // Priority   = High
    // =========================================
    test('TC_NO_0305: Verify Edit Hotel Name field accepts valid updates and enforces length cap', async ({ page, manageHotelsPage }) => {
        await step('Open edit form from first available row', async () => {
            await openEditForm(page, manageHotelsPage);
        });

        await step('Validate Hotel Name edit input behavior', async () => {
            const hotelNameInput = manageHotelsPage.getEditHotelNameInput();
            await expect(hotelNameInput).toBeVisible();

            const validName = 'QA Edit Hotel Name';
            await hotelNameInput.fill(validName);
            await expect(hotelNameInput).toHaveValue(validName);

            // Type past any plausible cap and require the field to have truncated it. A field with
            // no cap at all keeps all 301 characters and now fails here, which is the point.
            const longName = `H${'a'.repeat(300)}`;
            await hotelNameInput.fill(longName);
            const stored = await hotelNameInput.inputValue();
            expect(stored.length).toBeLessThan(longName.length);
        });
    });

    // ========== TC_NO_0306 =====================
    // TC_NO_0306 = Verify Edit City field validation when value is cleared
    // Priority   = Medium
    // =========================================
    test('TC_NO_0306: Verify Edit City field validation when value is cleared', async ({ page, manageHotelsPage }) => {
        await step('Open edit form from first available row', async () => {
            await openEditForm(page, manageHotelsPage);
        });

        await step('Clear city and verify the save is rejected', async () => {
            const cityInput = manageHotelsPage.getEditCityInput();
            await expect(cityInput).toBeVisible();

            await cityInput.clear();
            await manageHotelsPage.getEditSaveButton().click();

            await expectSaveWasBlocked(manageHotelsPage);
            await expect(cityInput).toHaveValue('');
        });
    });

    // ========== TC_NO_0307 =====================
    // TC_NO_0307 = Verify Edit Email field rejects invalid email format
    // Priority   = Medium
    // =========================================
    test('TC_NO_0307: Verify Edit Email field rejects invalid email format', async ({ page, manageHotelsPage }) => {
        await step('Open edit form from first available row', async () => {
            await openEditForm(page, manageHotelsPage);
        });

        await step('Set invalid email and verify the save is rejected', async () => {
            const emailInput = getDialogInputByLabel(manageHotelsPage, /Email/i);
            await expect(emailInput).toBeVisible();

            await emailInput.fill('invalid-email-format');
            await manageHotelsPage.getEditSaveButton().click();

            await expectSaveWasBlocked(manageHotelsPage);
        });
    });

    // ========== TC_NO_0308 =====================
    // TC_NO_0308 = Verify Edit Phone field rejects alphabetic input
    // Priority   = Medium
    // =========================================
    test('TC_NO_0308: Verify Edit Phone field rejects alphabetic input', async ({ page, manageHotelsPage }) => {
        await step('Open edit form from first available row', async () => {
            await openEditForm(page, manageHotelsPage);
        });

        await step('Set invalid phone text and verify the save is rejected', async () => {
            const phoneInput = getDialogInputByLabel(manageHotelsPage, /Phone|Mobile|Contact Number/i);
            await expect(phoneInput).toBeVisible();

            await phoneInput.fill('abcdef');
            await manageHotelsPage.getEditSaveButton().click();

            await expectSaveWasBlocked(manageHotelsPage);
        });
    });

    // ========== TC_NO_0309 =====================
    // TC_NO_0309 = Verify Edit Website field rejects invalid URL format
    // Priority   = Medium
    // =========================================
    test('TC_NO_0309: Verify Edit Website field rejects invalid URL format', async ({ page, manageHotelsPage }) => {
        await step('Open edit form from first available row', async () => {
            await openEditForm(page, manageHotelsPage);
        });

        await step('Set invalid website URL and verify the save is rejected', async () => {
            const websiteInput = getDialogInputByLabel(manageHotelsPage, /Website|URL/i);
            await expect(websiteInput).toBeVisible();

            await websiteInput.fill('not-a-valid-url');
            await manageHotelsPage.getEditSaveButton().click();

            await expectSaveWasBlocked(manageHotelsPage);
        });
    });

    // ========== TC_NO_0310 =====================
    // TC_NO_0310 = Verify Edit form can be closed without applying invalid changes
    // Priority   = Medium
    // =========================================
    test('TC_NO_0310: Verify Edit form can be closed without applying invalid changes', async ({ page, manageHotelsPage }) => {
        await step('Open edit form from first available row', async () => {
            await openEditForm(page, manageHotelsPage);
        });

        await step('Close the edit form via its Cancel control', async () => {
            const dialog = manageHotelsPage.getEditDialogContainer();
            await dialog.getByRole('button', { name: /Cancel|Close/i }).first().click();
            await expect(dialog).not.toBeVisible();
        });

        await step('Verify the list is still shown', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        });
    });
});
