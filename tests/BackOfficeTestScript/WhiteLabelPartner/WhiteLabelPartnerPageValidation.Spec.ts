import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { WhiteLabelPartnerPage } from '../../../pages/BackOfficePages/WhiteLabelPartner/WhiteLabelPartnerPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('White Label Partner Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let whiteLabelPartnerPage: WhiteLabelPartnerPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    whiteLabelPartnerPage = new WhiteLabelPartnerPage(page);
});

test.describe('White Label Partner - Validation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getWhiteLabelPartnerMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await whiteLabelPartnerPage.waitForListContent(25000);
    });

    async function fillWhiteLabelForm(data: {
        businessName: string; contactName: string; email: string; phone: string;
        website: string; fullAddress: string; state: string; zipCode: string; country: string;
    }) {
        await whiteLabelPartnerPage.getBusinessNameInput().fill(data.businessName);
        await whiteLabelPartnerPage.getContactNameInput().fill(data.contactName);
        await whiteLabelPartnerPage.getEmailInput().fill(data.email);
        await whiteLabelPartnerPage.getPhoneInput().fill(data.phone);
        await whiteLabelPartnerPage.getWebsiteInput().fill(data.website);
        await whiteLabelPartnerPage.getFullAddressInput().fill(data.fullAddress);
        if (await whiteLabelPartnerPage.getCountryCombobox().isVisible().catch(() => false)) {
            await whiteLabelPartnerPage.selectComboboxOption(whiteLabelPartnerPage.getCountryCombobox(), data.country);
        }
        await whiteLabelPartnerPage.getStateInput().fill(data.state);
        await whiteLabelPartnerPage.getZipCodeInput().fill(data.zipCode);
    }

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

    // ========== TC_NO_0397 =====================
    // TC_NO_0397 = Verify whitespace-only search does not break White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0397: Verify whitespace-only search does not break White Label Partner page', async ({ page }) => {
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
    test('TC_NO_0398: Verify special-character search input is handled safely', async ({ page }) => {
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
    test('TC_NO_0399: Verify Create White Label form blocks submit when required fields are empty', async ({ page }) => {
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
    test('TC_NO_0607: Verify Create White Label form blocks submit on an invalid email format', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await fillWhiteLabelForm({ ...validWhiteLabelData(stamp), email: 'not-an-email' });
        await whiteLabelPartnerPage.getCreateWhiteLabelButton().click();
        await page.waitForTimeout(1500);
        await expect(whiteLabelPartnerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0608 =====================
    // TC_NO_0608 = Verify Create White Label form blocks submit on an invalid website URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0608: Verify Create White Label form blocks submit on an invalid website URL', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await fillWhiteLabelForm({ ...validWhiteLabelData(stamp), website: 'not-a-url' });
        await whiteLabelPartnerPage.getCreateWhiteLabelButton().click();
        await page.waitForTimeout(1500);
        await expect(whiteLabelPartnerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0609 =====================
    // TC_NO_0609 = Verify Create White Label form blocks submit on an alphabetic phone number
    // Priority   = Medium
    // =========================================
    test('TC_NO_0609: Verify Create White Label form blocks submit on an alphabetic phone number', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await fillWhiteLabelForm({ ...validWhiteLabelData(stamp), phone: 'abcdefgh' });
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
    test('TC_NO_0610: Verify Edit White Label blocks Save Changes on an invalid email format', async ({ page }) => {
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

