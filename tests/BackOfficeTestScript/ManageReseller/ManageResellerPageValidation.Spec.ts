import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { ManageResellerPage } from '../../../pages/BackOfficePages/ManageReseller/ManageResellerPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('Manage Reseller Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let manageResellerPage: ManageResellerPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    manageResellerPage = new ManageResellerPage(page);
});

test.describe('Manage Reseller - Validation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getManageResellerMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        await manageResellerPage.waitForListContent(25000);
    });

    async function fillResellerForm(data: {
        businessName: string; contactName: string; email: string; phone: string;
        website: string; fullAddress: string; state: string; zipCode: string;
        commission: string; country: string;
    }) {
        await manageResellerPage.getBusinessNameInput().fill(data.businessName);
        await manageResellerPage.getContactNameInput().fill(data.contactName);
        await manageResellerPage.getEmailInput().fill(data.email);
        await manageResellerPage.getPhoneInput().fill(data.phone);
        await manageResellerPage.getWebsiteInput().fill(data.website);
        await manageResellerPage.getFullAddressInput().fill(data.fullAddress);
        if (await manageResellerPage.getCountryCombobox().isVisible().catch(() => false)) {
            await manageResellerPage.selectComboboxOption(manageResellerPage.getCountryCombobox(), data.country);
        }
        await manageResellerPage.getStateInput().fill(data.state);
        await manageResellerPage.getZipCodeInput().fill(data.zipCode);
        await manageResellerPage.getCommissionInput().fill(data.commission);
    }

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

    // ========== TC_NO_0387 =====================
    // TC_NO_0387 = Verify whitespace-only search does not break Manage Reseller page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0387: Verify whitespace-only search does not break Manage Reseller page', async ({ page }) => {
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
    test('TC_NO_0388: Verify special-character search input is handled safely', async ({ page }) => {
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
    test('TC_NO_0389: Verify Create Reseller form blocks submit when required fields are empty', async ({ page }) => {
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
    test('TC_NO_0601: Verify Create Reseller form blocks submit on an invalid email format', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillResellerForm({ ...validResellerData(stamp), email: 'not-an-email' });
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1500);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0602 =====================
    // TC_NO_0602 = Verify Create Reseller form blocks submit on an invalid website URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0602: Verify Create Reseller form blocks submit on an invalid website URL', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillResellerForm({ ...validResellerData(stamp), website: 'not-a-url' });
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1500);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0603 =====================
    // TC_NO_0603 = Verify Create Reseller form blocks submit on an alphabetic phone number
    // Priority   = Medium
    // =========================================
    test('TC_NO_0603: Verify Create Reseller form blocks submit on an alphabetic phone number', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillResellerForm({ ...validResellerData(stamp), phone: 'abcdefgh' });
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1500);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0604 =====================
    // TC_NO_0604 = Verify Create Reseller form blocks submit on a negative commission percentage
    // Priority   = Medium
    // =========================================
    test('TC_NO_0604: Verify Create Reseller form blocks submit on a negative commission percentage', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillResellerForm({ ...validResellerData(stamp), commission: '-5' });
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1500);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
    });

    // ========== TC_NO_0605 =====================
    // TC_NO_0605 = Verify Create Reseller form blocks submit on a commission percentage over 100
    // Priority   = Medium
    // =========================================
    test('TC_NO_0605: Verify Create Reseller form blocks submit on a commission percentage over 100', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await fillResellerForm({ ...validResellerData(stamp), commission: '150' });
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
    test('TC_NO_0606: Verify Edit Reseller blocks Save Changes on an invalid email format', async ({ page }) => {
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

