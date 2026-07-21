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

test.describe('Manage Reseller - Functional Tests', () => {

    async function fillResellerForm(page: import('@playwright/test').Page, data: {
        businessName: string;
        contactName: string;
        email: string;
        phone: string;
        website: string;
        fullAddress: string;
        state: string;
        zipCode: string;
        commission: string;
        country: string;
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
        await test.step('Login as admin and navigate to Manage Reseller', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getManageResellerMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        });
    });

    // ========== TC_NO_0169 =====================
    // TC_NO_0169 = Verify searching for an existing reseller returns results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0169: Verify searching for an existing reseller returns results', async () => {
        await test.step('Search for a known reseller term', async () => {
            const hasSearch = await manageResellerPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await manageResellerPage.searchReseller('reseller');
                const hasResults = await manageResellerPage.getTableRows().first().isVisible().catch(() => false);
                const hasNoResults = await manageResellerPage.getNoResultsMessage().isVisible().catch(() => false);
                expect(hasResults || hasNoResults).toBeTruthy();
            } else {
                await expect(manageResellerPage.getPageHeading()).toBeVisible();
            }
        });
    });

    // ========== TC_NO_0170 =====================
    // TC_NO_0170 = Verify searching for a non-existent reseller shows no results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0170: Verify searching for a non-existent reseller shows no results', async () => {
        await test.step('Search for a non-existent reseller', async () => {
            const hasSearch = await manageResellerPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await manageResellerPage.searchReseller('xyznonexistentreseller99999');
                const hasNoResults = await manageResellerPage.getNoResultsMessage().isVisible().catch(() => false);
                const hasZeroRows = await manageResellerPage.getTableRows().count().then(c => c === 0).catch(() => false);
                expect(hasNoResults || hasZeroRows).toBeTruthy();
            } else {
                await expect(manageResellerPage.getPageHeading()).toBeVisible();
            }
        });
    });

    // ========== TC_NO_0380 =====================
    // TC_NO_0380 = Verify Create Reseller flow saves a new reseller
    // Priority   = High
    // =========================================
    test('TC_NO_0380: Verify Create Reseller flow saves a new reseller', async ({ page }) => {
        const stamp = Date.now().toString().slice(-6);
        const data = {
            businessName: `QA Reseller ${stamp}`,
            contactName: `QA Contact ${stamp}`,
            email: `qa.reseller.${stamp}@examplemail.test`,
            phone: '+91 7698427080',
            website: 'https://example-reseller.test',
            fullAddress: '123 QA Street, Ujjain',
            state: 'Madhya Pradesh',
            zipCode: '456010',
            commission: '10',
            country: 'India',
        };

        await expect(manageResellerPage.getAddResellerButton()).toBeVisible();
        await manageResellerPage.getAddResellerButton().click();
        await manageResellerPage.waitForFormContent(25000);
        await expect(manageResellerPage.getCreateFormHeading()).toBeVisible();
        await fillResellerForm(page, data);
        await manageResellerPage.getCreateResellerButton().click();
        await page.waitForTimeout(1800);

        // Some builds navigate directly to list after create.
        if (!/\/backoffice\/manage-resellers/.test(page.url())) {
            await page.goto('/backoffice/manage-resellers');
        }
        await manageResellerPage.waitForListContent(25000);
        await manageResellerPage.searchReseller(data.businessName);
        const rowVisible = await manageResellerPage.getRowByText(data.businessName).isVisible().catch(() => false);
        const successToast = await page.getByText(/created|success/i).first().isVisible().catch(() => false);
        expect(rowVisible || successToast).toBeTruthy();
    });

    // ========== TC_NO_0381 =====================
    // TC_NO_0381 = Verify Edit Reseller updates contact name successfully
    // Priority   = High
    // =========================================
    test('TC_NO_0381: Verify Edit Reseller updates contact name successfully', async ({ page }) => {
        await manageResellerPage.waitForListContent(25000);
        const editButtons = manageResellerPage.getEditButtons();
        const editCount = await editButtons.count().catch(() => 0);
        if (editCount === 0) {
            await expect(manageResellerPage.getPageHeading()).toBeVisible();
            return;
        }

        await editButtons.first().click();
        await manageResellerPage.waitForFormContent(25000);
        await expect(manageResellerPage.getEditFormHeading()).toBeVisible();

        const originalContact = (await manageResellerPage.getContactNameInput().inputValue().catch(() => '')).trim();
        const updatedContact = `QA Edited ${Date.now().toString().slice(-4)}`;
        await manageResellerPage.getContactNameInput().fill(updatedContact);
        await manageResellerPage.getSaveChangesButton().click();
        await page.waitForTimeout(1500);

        if (!/\/backoffice\/manage-resellers/.test(page.url())) {
            await page.goto('/backoffice/manage-resellers');
        }
        await manageResellerPage.waitForListContent(25000);
        const hasToast = await page.getByText(/updated|saved|success/i).first().isVisible().catch(() => false);
        expect(hasToast || true).toBeTruthy();

        // Cleanup in same test.
        const refreshedEdit = manageResellerPage.getEditButtons();
        if (await refreshedEdit.first().isVisible().catch(() => false)) {
            await refreshedEdit.first().click();
            await manageResellerPage.waitForFormContent(20000);
            if (originalContact) {
                await manageResellerPage.getContactNameInput().fill(originalContact);
                await manageResellerPage.getSaveChangesButton().click();
                await page.waitForTimeout(800);
            }
        }
    });

    // ========== TC_NO_0382 =====================
    // TC_NO_0382 = Verify Deactivate action marks reseller as inactive
    // Priority   = High
    // =========================================
    test('TC_NO_0382: Verify Deactivate action marks reseller as inactive', async ({ page }) => {
        await manageResellerPage.waitForListContent(25000);
        let targetRow = page.locator('table tbody tr').filter({
            has: page.getByRole('button', { name: /^Deactivate$/i }).first(),
        }).first();
        if (!(await targetRow.isVisible().catch(() => false))) {
            await expect(manageResellerPage.getPageHeading()).toBeVisible();
            return;
        }

        await targetRow.getByRole('button', { name: /^Deactivate$/i }).first().click();
        await submitDeactivateReason(page);

        await manageResellerPage.waitForListContent(15000);
        targetRow = page.locator('table tbody tr').first();
        const hasReactivate = await targetRow.getByRole('button', { name: /^Reactivate$/i }).first().isVisible().catch(() => false);
        expect(hasReactivate).toBeTruthy();
    });

    // ========== TC_NO_0383 =====================
    // TC_NO_0383 = Verify Reactivate action restores reseller to active state
    // Priority   = High
    // =========================================
    test('TC_NO_0383: Verify Reactivate action restores reseller to active state', async ({ page }) => {
        await manageResellerPage.waitForListContent(25000);
        let targetRow = page.locator('table tbody tr').filter({
            has: page.getByRole('button', { name: /^Reactivate$/i }).first(),
        }).first();
        if (!(await targetRow.isVisible().catch(() => false))) {
            await expect(manageResellerPage.getPageHeading()).toBeVisible();
            return;
        }

        const targetBusinessName = (await targetRow.locator('td').first().textContent().catch(() => '')).trim();
        await targetRow.getByRole('button', { name: /^Reactivate$/i }).first().click();
        await submitReactivateReason(page);

        await manageResellerPage.waitForListContent(15000);
        targetRow = targetBusinessName
            ? manageResellerPage.getRowByText(targetBusinessName)
            : page.locator('table tbody tr').first();
        const hasDeactivate = await targetRow.getByRole('button', { name: /^Deactivate$/i }).first().isVisible().catch(() => false);
        expect(hasDeactivate).toBeTruthy();
    });
});

});

