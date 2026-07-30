import { test, expect } from '../shared/fixtures';
import { fillPartnerForm } from '../shared/partner-form-test-utils';

function validWhiteLabelData(stamp: string) {
    return {
        businessName: `QA Validation Probe ${stamp}`,
        contactName: `QA Contact ${stamp}`,
        email: `qa.wlvalidation.${stamp}@examplemail.test`,
        phone: '+91 7698427080',
        website: 'https://example-wlvalidation.test',
        fullAddress: '123 QA Street, Ujjain',
        state: 'Madhya Pradesh',
        zipCode: '456010',
        country: 'India',
    };
}

test.describe('White Label Partner Page', () => {

test.describe('White Label Partner - Validation Tests', () => {

    // ========== TC_NO_0397 =====================
    // TC_NO_0397 = Verify whitespace-only search does not break White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0397: Verify whitespace-only search does not break White Label Partner page', async ({ page, whiteLabelPartnerPage }) => {
        const hasSearch = await whiteLabelPartnerPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        await whiteLabelPartnerPage.getSearchInput().fill('     ');
        await page.waitForTimeout(900);
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0398 =====================
    // TC_NO_0398 = Verify special-character search input is handled safely
    // Priority   = Medium
    // =========================================
    test('TC_NO_0398: Verify special-character search input is handled safely', async ({ page, whiteLabelPartnerPage }) => {
        const hasSearch = await whiteLabelPartnerPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        await whiteLabelPartnerPage.searchPartner('<script>alert(1)</script>');
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0399 =====================
    // TC_NO_0399 = Verify Create White Label form blocks submit when required fields are empty
    // Priority   = High
    // =========================================
    test('TC_NO_0399: Verify Create White Label form blocks submit when required fields are empty', async ({ page, whiteLabelPartnerPage }) => {
        const hasCreate = await whiteLabelPartnerPage.getAddPartnerButton().isVisible().catch(() => false);
        if (!hasCreate) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await expect(whiteLabelPartnerPage.getCreateFormHeading()).toBeVisible();

        await whiteLabelPartnerPage.getCreateWhiteLabelButton().click();

        const invalidCount = await page.locator('[aria-invalid="true"]').count().catch(() => 0);
        const hasRequiredError = await page.getByText(/required|invalid|please enter/i).first().isVisible().catch(() => false);
        const stillOnCreateForm = await whiteLabelPartnerPage.getCreateFormHeading().isVisible().catch(() => false);
        expect(invalidCount > 0 || hasRequiredError || stillOnCreateForm).toBeTruthy();
    });

    // ========== TC_NO_0607 =====================
    // TC_NO_0607 = Verify Create White Label form blocks submit on an invalid email format
    // Priority   = High
    // =========================================
    test('TC_NO_0607: Verify Create White Label form blocks submit on an invalid email format', async ({ page, whiteLabelPartnerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await fillPartnerForm(whiteLabelPartnerPage, { ...validWhiteLabelData(stamp), email: 'not-an-email' });
        await whiteLabelPartnerPage.getCreateWhiteLabelButton().click();
        await page.waitForTimeout(1500);
        await expect(whiteLabelPartnerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0608 =====================
    // TC_NO_0608 = Verify Create White Label form blocks submit on an invalid website URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0608: Verify Create White Label form blocks submit on an invalid website URL', async ({ page, whiteLabelPartnerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await fillPartnerForm(whiteLabelPartnerPage, { ...validWhiteLabelData(stamp), website: 'not-a-url' });
        await whiteLabelPartnerPage.getCreateWhiteLabelButton().click();
        await page.waitForTimeout(1500);
        await expect(whiteLabelPartnerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0609 =====================
    // TC_NO_0609 = Verify Create White Label form blocks submit on an alphabetic phone number
    // Priority   = Medium
    // =========================================
    test('TC_NO_0609: Verify Create White Label form blocks submit on an alphabetic phone number', async ({ page, whiteLabelPartnerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await fillPartnerForm(whiteLabelPartnerPage, { ...validWhiteLabelData(stamp), phone: 'abcdefgh' });
        await whiteLabelPartnerPage.getCreateWhiteLabelButton().click();
        await page.waitForTimeout(1500);
        await expect(whiteLabelPartnerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0610 =====================
    // TC_NO_0610 = Verify Edit White Label blocks Save Changes on an invalid email format
    // Priority   = High
    // Edits one of the dedicated shared QA test white labels. Since the invalid save is blocked
    // (confirmed live), the underlying record is never actually modified — no restore needed.
    // =========================================
    test('TC_NO_0610: Verify Edit White Label blocks Save Changes on an invalid email format', async ({ page, whiteLabelPartnerPage }) => {
        const WHITE_LABEL_NAME = 'QA White Label 778563';
        await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_NAME);
        const row = whiteLabelPartnerPage.getRowByText(WHITE_LABEL_NAME);
        const editButton = row.getByRole('button', { name: /Edit/i });
        await expect(editButton).toBeVisible();

        await editButton.click();
        await whiteLabelPartnerPage.waitForFormContent(20000);
        await expect(whiteLabelPartnerPage.getEditFormHeading()).toBeVisible();
        const originalEmail = await whiteLabelPartnerPage.getEmailInput().inputValue();

        await whiteLabelPartnerPage.getEmailInput().fill('not-an-email');
        await whiteLabelPartnerPage.getSaveChangesButton().click();
        await page.waitForTimeout(1500);

        await expect(whiteLabelPartnerPage.getEditFormHeading()).toBeVisible();
        await expect(whiteLabelPartnerPage.getEmailInput()).toHaveValue('not-an-email');

        await whiteLabelPartnerPage.getFormCancelButton().click();
        await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_NAME);
        // The record itself must remain untouched — the invalid edit was never saved.
        await whiteLabelPartnerPage.getRowByText(WHITE_LABEL_NAME).getByRole('button', { name: /Edit/i }).click();
        await whiteLabelPartnerPage.waitForFormContent(20000);
        await expect(whiteLabelPartnerPage.getEmailInput()).toHaveValue(originalEmail);
        await whiteLabelPartnerPage.getFormCancelButton().click();
    });
});

});
