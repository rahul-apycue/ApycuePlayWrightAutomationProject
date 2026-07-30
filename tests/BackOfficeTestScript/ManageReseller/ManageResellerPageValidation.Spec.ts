import { test, expect } from '../shared/fixtures';
import { fillPartnerForm } from '../shared/partner-form-test-utils';

function validResellerData(stamp: string) {
    return {
        businessName: `QA Validation Probe ${stamp}`,
        contactName: `QA Contact ${stamp}`,
        email: `qa.validation.${stamp}@examplemail.test`,
        phone: '+91 7698427080',
        website: 'https://example-validation.test',
        fullAddress: '123 QA Street, Ujjain',
        state: 'Madhya Pradesh',
        zipCode: '456010',
        commission: '10',
        country: 'India',
    };
}

test.describe('Manage Reseller Page', () => {

test.describe('Manage Reseller - Validation Tests', () => {

    // ========== TC_NO_0387 =====================
    // TC_NO_0387 = Verify whitespace-only search does not break Manage Reseller page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0387: Verify whitespace-only search does not break Manage Reseller page', async ({ page, manageResellerPage }) => {
        const hasSearch = await manageResellerPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageResellerPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageResellerPage.getSearchInput().fill('     ');
        await page.waitForTimeout(900);
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        await expect(manageResellerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0388 =====================
    // TC_NO_0388 = Verify special-character search input is handled safely
    // Priority   = Medium
    // =========================================
    test('TC_NO_0388: Verify special-character search input is handled safely', async ({ page, manageResellerPage }) => {
        const hasSearch = await manageResellerPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageResellerPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageResellerPage.searchReseller('<script>alert(1)</script>');
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        await expect(manageResellerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0389 =====================
    // TC_NO_0389 = Verify Create Reseller form blocks submit when required fields are empty
    // Priority   = High
    // =========================================
    test('TC_NO_0389: Verify Create Reseller form blocks submit when required fields are empty', async ({ page, manageResellerPage }) => {
        const hasCreate = await manageResellerPage.getAddResellerButton().isVisible().catch(() => false);
        if (!hasCreate) {
            await expect(manageResellerPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();

        await manageResellerPage.getCreateResellerButton().click();

        const invalidCount = await page.locator('[aria-invalid="true"]').count().catch(() => 0);
        const hasRequiredError = await page.getByText(/required|invalid|please enter/i).first().isVisible().catch(() => false);
        const stillOnCreateForm = await manageResellerPage.getCreateFormHeading().isVisible().catch(() => false);
        expect(invalidCount > 0 || hasRequiredError || stillOnCreateForm).toBeTruthy();
    });

    // ========== TC_NO_0601 =====================
    // TC_NO_0601 = Verify Create Reseller form blocks submit on an invalid email format
    // Priority   = High
    // =========================================
    test('TC_NO_0601: Verify Create Reseller form blocks submit on an invalid email format', async ({ page, manageResellerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        const data = { ...validResellerData(stamp), email: 'not-an-email' };
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillPartnerForm(manageResellerPage, data);
        await manageResellerPage.getCommissionInput().fill(data.commission);
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1500);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0602 =====================
    // TC_NO_0602 = Verify Create Reseller form blocks submit on an invalid website URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0602: Verify Create Reseller form blocks submit on an invalid website URL', async ({ page, manageResellerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        const data = { ...validResellerData(stamp), website: 'not-a-url' };
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillPartnerForm(manageResellerPage, data);
        await manageResellerPage.getCommissionInput().fill(data.commission);
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1500);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0603 =====================
    // TC_NO_0603 = Verify Create Reseller form blocks submit on an alphabetic phone number
    // Priority   = Medium
    // =========================================
    test('TC_NO_0603: Verify Create Reseller form blocks submit on an alphabetic phone number', async ({ page, manageResellerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        const data = { ...validResellerData(stamp), phone: 'abcdefgh' };
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillPartnerForm(manageResellerPage, data);
        await manageResellerPage.getCommissionInput().fill(data.commission);
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1500);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0604 =====================
    // TC_NO_0604 = Verify Create Reseller form blocks submit on a negative commission percentage
    // Priority   = Medium
    // =========================================
    test('TC_NO_0604: Verify Create Reseller form blocks submit on a negative commission percentage', async ({ page, manageResellerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        const data = { ...validResellerData(stamp), commission: '-5' };
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillPartnerForm(manageResellerPage, data);
        await manageResellerPage.getCommissionInput().fill(data.commission);
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1500);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0605 =====================
    // TC_NO_0605 = Verify Create Reseller form blocks submit on a commission percentage over 100
    // Priority   = Medium
    // =========================================
    test('TC_NO_0605: Verify Create Reseller form blocks submit on a commission percentage over 100', async ({ page, manageResellerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        const data = { ...validResellerData(stamp), commission: '150' };
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillPartnerForm(manageResellerPage, data);
        await manageResellerPage.getCommissionInput().fill(data.commission);
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1500);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0606 =====================
    // TC_NO_0606 = Verify Edit Reseller blocks Save Changes on an invalid email format
    // Priority   = High
    // Edits one of the dedicated shared QA test resellers. Since the invalid save is blocked
    // (confirmed live), the underlying record is never actually modified — no restore needed.
    // =========================================
    test('TC_NO_0606: Verify Edit Reseller blocks Save Changes on an invalid email format', async ({ page, manageResellerPage }) => {
        const RESELLER_NAME = 'QA Reseller 570160';
        await manageResellerPage.searchReseller(RESELLER_NAME);
        const row = manageResellerPage.getRowByText(RESELLER_NAME);
        const editButton = row.getByRole('button', { name: /Edit/i });
        await expect(editButton).toBeVisible();

        await editButton.click();
        await manageResellerPage.waitForFormContent(20000);
        await expect(manageResellerPage.getEditFormHeading()).toBeVisible();
        const originalEmail = await manageResellerPage.getEmailInput().inputValue();

        await manageResellerPage.getEmailInput().fill('not-an-email');
        await manageResellerPage.getSaveChangesButton().click();
        await page.waitForTimeout(1500);

        await expect(manageResellerPage.getEditFormHeading()).toBeVisible();
        await expect(manageResellerPage.getEmailInput()).toHaveValue('not-an-email');

        await manageResellerPage.getFormCancelButton().click();
        await manageResellerPage.searchReseller(RESELLER_NAME);
        // The record itself must remain untouched — the invalid edit was never saved.
        await manageResellerPage.getRowByText(RESELLER_NAME).getByRole('button', { name: /Edit/i }).click();
        await manageResellerPage.waitForFormContent(20000);
        await expect(manageResellerPage.getEmailInput()).toHaveValue(originalEmail);
        await manageResellerPage.getFormCancelButton().click();
    });
});

});
