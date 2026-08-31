import { test, expect } from '../shared/fixtures';
import { fillPartnerForm } from '../shared/partner-form-test-utils';
import { expectStillVisibleAfterSettle } from '../../../pages/shared/wait-utils';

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
        await expect(whiteLabelPartnerPage.searchInput).toBeVisible();

        await whiteLabelPartnerPage.searchPartner('     ');

        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.pageHeading).toBeVisible();
    });

    // ========== TC_NO_0398 =====================
    // TC_NO_0398 = Verify special-character search input is handled safely
    // Priority   = Medium
    // =========================================
    test('TC_NO_0398: Verify special-character search input is handled safely', async ({ page, whiteLabelPartnerPage }) => {
        await expect(whiteLabelPartnerPage.searchInput).toBeVisible();

        await whiteLabelPartnerPage.searchPartner('<script>alert(1)</script>');
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.pageHeading).toBeVisible();
    });

    // ========== TC_NO_0399 =====================
    // TC_NO_0399 = Verify Create White Label form blocks submit when required fields are empty
    // Priority   = High
    // =========================================
    test('TC_NO_0399: Verify Create White Label form blocks submit when required fields are empty', async ({ whiteLabelPartnerPage }) => {
        await expect(whiteLabelPartnerPage.addPartnerButton).toBeVisible();
        await whiteLabelPartnerPage.addPartnerButton.click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await expect(whiteLabelPartnerPage.createFormHeading).toBeVisible();

        await whiteLabelPartnerPage.createWhiteLabelButton.click();

        // This app rejects invalid submits silently — no banner, no disabled button — so the form
        // still being open IS the rejection (see CLAUDE.md). The previous three-way OR ended in
        // "...or the create form is still visible", making the whole assertion unfalsifiable.
        await expectStillVisibleAfterSettle(whiteLabelPartnerPage.createFormHeading);
    });

    // ========== TC_NO_0607 =====================
    // TC_NO_0607 = Verify Create White Label form blocks submit on an invalid email format
    // Priority   = High
    // =========================================
    test('TC_NO_0607: Verify Create White Label form blocks submit on an invalid email format', async ({ page, whiteLabelPartnerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        await whiteLabelPartnerPage.addPartnerButton.click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await fillPartnerForm(whiteLabelPartnerPage, { ...validWhiteLabelData(stamp), email: 'not-an-email' });
        await whiteLabelPartnerPage.createWhiteLabelButton.click();
        await expectStillVisibleAfterSettle(whiteLabelPartnerPage.createFormHeading);
    });

    // ========== TC_NO_0608 =====================
    // TC_NO_0608 = Verify Create White Label form blocks submit on an invalid website URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0608: Verify Create White Label form blocks submit on an invalid website URL', async ({ page, whiteLabelPartnerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        await whiteLabelPartnerPage.addPartnerButton.click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await fillPartnerForm(whiteLabelPartnerPage, { ...validWhiteLabelData(stamp), website: 'not-a-url' });
        await whiteLabelPartnerPage.createWhiteLabelButton.click();
        await expectStillVisibleAfterSettle(whiteLabelPartnerPage.createFormHeading);
    });

    // ========== TC_NO_0609 =====================
    // TC_NO_0609 = Verify Create White Label form blocks submit on an alphabetic phone number
    // Priority   = Medium
    // =========================================
    test('TC_NO_0609: Verify Create White Label form blocks submit on an alphabetic phone number', async ({ page, whiteLabelPartnerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        await whiteLabelPartnerPage.addPartnerButton.click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await fillPartnerForm(whiteLabelPartnerPage, { ...validWhiteLabelData(stamp), phone: 'abcdefgh' });
        await whiteLabelPartnerPage.createWhiteLabelButton.click();
        await expectStillVisibleAfterSettle(whiteLabelPartnerPage.createFormHeading);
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
        await expect(whiteLabelPartnerPage.editFormHeading).toBeVisible();
        const originalEmail = await whiteLabelPartnerPage.emailInput.inputValue();

        await whiteLabelPartnerPage.emailInput.fill('not-an-email');
        await whiteLabelPartnerPage.saveChangesButton.click();

        await expectStillVisibleAfterSettle(whiteLabelPartnerPage.editFormHeading);
        await expect(whiteLabelPartnerPage.emailInput).toHaveValue('not-an-email');

        await whiteLabelPartnerPage.formCancelButton.click();
        await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_NAME);
        // The record itself must remain untouched — the invalid edit was never saved.
        await whiteLabelPartnerPage.getRowByText(WHITE_LABEL_NAME).getByRole('button', { name: /Edit/i }).click();
        await whiteLabelPartnerPage.waitForFormContent(20000);
        await expect(whiteLabelPartnerPage.emailInput).toHaveValue(originalEmail);
        await whiteLabelPartnerPage.formCancelButton.click();
    });
});

});
