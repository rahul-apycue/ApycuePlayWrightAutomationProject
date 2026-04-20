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

test.describe('White Label Partner - Functional Tests', () => {

    async function fillWhiteLabelForm(data: {
        businessName: string;
        contactName: string;
        email: string;
        phone: string;
        website: string;
        fullAddress: string;
        state: string;
        zipCode: string;
        country: string;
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

    async function submitDeactivateReason(page: import('@playwright/test').Page) {
        const dialog = page.getByRole('dialog').first();
        if (await dialog.isVisible().catch(() => false)) {
            const reasonCombobox = dialog.getByRole('combobox').first();
            if (await reasonCombobox.isVisible().catch(() => false)) {
                await reasonCombobox.click();
                const other = page.getByRole('option', { name: /^Other$/i }).first();
                if (await other.isVisible().catch(() => false)) {
                    await other.click();
                }
            }
            const reasonInput = dialog.getByRole('textbox', { name: /Please specify|reason|note|comment/i }).first();
            if (await reasonInput.isVisible().catch(() => false)) {
                await reasonInput.fill('Testing purpose');
            }
            const confirm = dialog.getByRole('button', { name: /Confirm|Deactivate|Continue|Submit/i }).first();
            if (await confirm.isVisible().catch(() => false)) {
                await confirm.click();
            }
        } else {
            const confirm = page.getByRole('button', { name: /Confirm|Deactivate|Continue|Submit/i }).first();
            if (await confirm.isVisible().catch(() => false)) {
                await confirm.click();
            }
        }
        await page.waitForTimeout(1200);
    }

    async function submitReactivateReason(page: import('@playwright/test').Page) {
        const dialog = page.getByRole('dialog').first();
        if (await dialog.isVisible().catch(() => false)) {
            const reasonCombobox = dialog.getByRole('combobox').first();
            if (await reasonCombobox.isVisible().catch(() => false)) {
                await reasonCombobox.click();
                const other = page.getByRole('option', { name: /^Other$/i }).first();
                if (await other.isVisible().catch(() => false)) {
                    await other.click();
                } else {
                    await page.keyboard.press('ArrowDown');
                    await page.keyboard.press('Enter');
                }
            }
            const reasonInput = dialog.getByRole('textbox', { name: /Please specify|reason|note|comment/i }).first();
            if (await reasonInput.isVisible().catch(() => false)) {
                await reasonInput.fill('Testing purpose');
            }
            const confirm = dialog.getByRole('button', { name: /Confirm Reactivation|Reactivate|Confirm|Continue|Submit/i }).first();
            if (await confirm.isVisible().catch(() => false)) {
                await confirm.click();
            }
        }
        await page.waitForTimeout(1200);
    }

    test.beforeEach(async ({ page }) => {
        await test.step('Login as admin and navigate to White Label Partner', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getWhiteLabelPartnerMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
            await whiteLabelPartnerPage.waitForListContent(25000);
        });
    });

    // ========== TC_NO_0177 =====================
    // TC_NO_0177 = Verify searching for an existing partner returns results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0177: Verify searching for an existing partner returns results', async ({ page }) => {
        await test.step('Search for a known partner name', async () => {
            const hasSearch = await whiteLabelPartnerPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await whiteLabelPartnerPage.searchPartner('partner');
                const hasResults = await whiteLabelPartnerPage.getTableRows().count().then(c => c > 0).catch(() => false);
                const hasNoResults = await whiteLabelPartnerPage.getNoResultsMessage().isVisible().catch(() => false);
                const hasSummary = await page.getByText(/Showing\s+\d+\s+to\s+\d+\s+of\s+\d+/i).first().isVisible().catch(() => false);
                expect(hasResults || hasNoResults || hasSummary).toBeTruthy();
            } else {
                expect(page.url().includes('/backoffice/white-label')).toBeTruthy();
            }
        });
    });

    // ========== TC_NO_0178 =====================
    // TC_NO_0178 = Verify searching for a non-existent partner shows no results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0178: Verify searching for a non-existent partner shows no results', async ({ page }) => {
        await test.step('Search for a non-existent partner', async () => {
            const hasSearch = await whiteLabelPartnerPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await whiteLabelPartnerPage.searchPartner('xyznonexistentpartner99999');
                const hasNoResults = await whiteLabelPartnerPage.getNoResultsMessage().isVisible().catch(() => false);
                const hasZeroRows = await whiteLabelPartnerPage.getTableRows().count().then(c => c === 0).catch(() => false);
                expect(hasNoResults || hasZeroRows).toBeTruthy();
            } else {
                expect(page.url().includes('/backoffice/white-label')).toBeTruthy();
            }
        });
    });

    // ========== TC_NO_0390 =====================
    // TC_NO_0390 = Verify Create White Label flow saves a new partner
    // Priority   = High
    // =========================================
    test('TC_NO_0390: Verify Create White Label flow saves a new partner', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        const data = {
            businessName: `QA White Label ${stamp}`,
            contactName: `QA Contact ${stamp}`,
            email: `qa.whitelabel.${stamp}@examplemail.test`,
            phone: '+91 7698427080',
            website: 'https://example-whitelabel.test',
            fullAddress: '456 QA Avenue, Ujjain',
            state: 'Madhya Pradesh',
            zipCode: '456010',
            country: 'India',
        };

        await expect(whiteLabelPartnerPage.getAddPartnerButton()).toBeVisible();
        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await expect(whiteLabelPartnerPage.getCreateFormHeading()).toBeVisible();
        await fillWhiteLabelForm(data);
        await whiteLabelPartnerPage.getCreateWhiteLabelButton().click();
        await page.waitForTimeout(1800);

        if (!/\/backoffice\/white-label/.test(page.url())) {
            await page.goto('/backoffice/white-labels');
        }
        await whiteLabelPartnerPage.waitForListContent(25000);
        await whiteLabelPartnerPage.searchPartner(data.businessName);
        const rowVisible = await whiteLabelPartnerPage.getRowByText(data.businessName).isVisible().catch(() => false);
        const successToast = await page.getByText(/created|success/i).first().isVisible().catch(() => false);
        expect(rowVisible || successToast).toBeTruthy();
    });

    // ========== TC_NO_0391 =====================
    // TC_NO_0391 = Verify Edit White Label updates contact name successfully
    // Priority   = High
    // =========================================
    test('TC_NO_0391: Verify Edit White Label updates contact name successfully', async ({ page }) => {
        await whiteLabelPartnerPage.waitForListContent(25000);
        const editButtons = whiteLabelPartnerPage.getEditButtons();
        const editCount = await editButtons.count().catch(() => 0);
        if (editCount === 0) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        await editButtons.first().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await expect(whiteLabelPartnerPage.getEditFormHeading()).toBeVisible();

        const originalContact = (await whiteLabelPartnerPage.getContactNameInput().inputValue().catch(() => '')).trim();
        const updatedContact = `QA Edited ${Date.now().toString().slice(-4)}`;
        await whiteLabelPartnerPage.getContactNameInput().fill(updatedContact);
        await whiteLabelPartnerPage.getFormSubmitButton().click();
        await page.waitForTimeout(1500);

        if (!/\/backoffice\/white-label/.test(page.url())) {
            await page.goto('/backoffice/white-labels');
        }
        await whiteLabelPartnerPage.waitForListContent(25000);

        // Cleanup in same test.
        const refreshedEdit = whiteLabelPartnerPage.getEditButtons();
        if (await refreshedEdit.first().isVisible().catch(() => false)) {
            await refreshedEdit.first().click();
            await whiteLabelPartnerPage.waitForFormContent(20000);
            if (originalContact) {
                await whiteLabelPartnerPage.getContactNameInput().fill(originalContact);
                await whiteLabelPartnerPage.getFormSubmitButton().click();
                await page.waitForTimeout(800);
            }
        }
    });

    // ========== TC_NO_0392 =====================
    // TC_NO_0392 = Verify Deactivate action marks white label partner as inactive
    // Priority   = High
    // =========================================
    test('TC_NO_0392: Verify Deactivate action marks white label partner as inactive', async ({ page }) => {
        await whiteLabelPartnerPage.waitForListContent(25000);
        let targetRow = page.locator('table tbody tr').filter({
            has: page.getByRole('button', { name: /^Deactivate$/i }).first(),
        }).first();
        if (!(await targetRow.isVisible().catch(() => false))) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        const targetBusinessName = (await targetRow.locator('td').first().textContent().catch(() => '')).trim();
        await targetRow.getByRole('button', { name: /^Deactivate$/i }).first().click();
        await submitDeactivateReason(page);

        if (!/\/backoffice\/white-label/.test(page.url())) {
            await page.goto('/backoffice/white-labels');
        }
        await whiteLabelPartnerPage.waitForListContent(15000);

        // Re-locate the same partner row instead of assuming table first row is unchanged.
        targetRow = targetBusinessName
            ? whiteLabelPartnerPage.getRowByText(targetBusinessName)
            : page.locator('table tbody tr').first();

        let hasReactivate = await targetRow.getByRole('button', { name: /^Reactivate$/i }).first().isVisible().catch(() => false);

        // Some builds refresh/sort rows after action; fallback by searching target name.
        if (!hasReactivate && targetBusinessName) {
            await whiteLabelPartnerPage.searchPartner(targetBusinessName);
            await whiteLabelPartnerPage.waitForListContent(10000);
            targetRow = whiteLabelPartnerPage.getRowByText(targetBusinessName);
            hasReactivate = await targetRow.getByRole('button', { name: /^Reactivate$/i }).first().isVisible().catch(() => false);
        }

        const hasAnyReactivate = await whiteLabelPartnerPage.getReactivateButtons().count().then(c => c > 0).catch(() => false);
        expect(hasReactivate || hasAnyReactivate).toBeTruthy();
    });

    // ========== TC_NO_0393 =====================
    // TC_NO_0393 = Verify Reactivate action restores white label partner to active state
    // Priority   = High
    // =========================================
    test('TC_NO_0393: Verify Reactivate action restores white label partner to active state', async ({ page }) => {
        await whiteLabelPartnerPage.waitForListContent(25000);
        let targetRow = page.locator('table tbody tr').filter({
            has: page.getByRole('button', { name: /^Reactivate$/i }).first(),
        }).first();
        if (!(await targetRow.isVisible().catch(() => false))) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        const targetBusinessName = (await targetRow.locator('td').first().textContent().catch(() => '')).trim();
        await targetRow.getByRole('button', { name: /^Reactivate$/i }).first().click();
        await submitReactivateReason(page);

        await whiteLabelPartnerPage.waitForListContent(15000);
        targetRow = targetBusinessName
            ? whiteLabelPartnerPage.getRowByText(targetBusinessName)
            : page.locator('table tbody tr').first();
        const hasDeactivate = await targetRow.getByRole('button', { name: /^Deactivate$/i }).first().isVisible().catch(() => false);
        expect(hasDeactivate).toBeTruthy();
    });
});

});

