import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { ManageHotelsPage } from '../../../pages/BackOfficePages/ManageHotels/ManageHotelsPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('Manage Hotels Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let manageHotelsPage: ManageHotelsPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    manageHotelsPage = new ManageHotelsPage(page);
});

test.describe('Manage Hotels - Validation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getManageHotelsMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.getHotelCodeSearchInput()).toBeVisible();
    });

    // ========== TC_NO_0582 =====================
    // TC_NO_0582 = Verify whitespace-only search does not break Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0582: Verify whitespace-only search does not break Manage Hotels page', async ({ page }) => {
        await manageHotelsPage.searchHotelByCode('     ');
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0583 =====================
    // TC_NO_0583 = Verify special-character search input is handled safely
    // Priority   = Medium
    // =========================================
    test('TC_NO_0583: Verify special-character search input is handled safely', async ({ page }) => {
        await manageHotelsPage.searchHotelByCode('<script>alert(1)</script>');
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0584 =====================
    // TC_NO_0584 = Verify long search input is accepted without crashing the Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0584: Verify long search input is accepted without crashing the Manage Hotels page', async ({ page }) => {
        await manageHotelsPage.searchHotelByCode('1'.repeat(300));
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.getPageHeading()).toBeVisible();
        const hasNoResults = await manageHotelsPage.getNoResultsMessage().isVisible().catch(() => false);
        const hasZeroRows = await manageHotelsPage.getTableBodyRows().count().then(c => c === 0).catch(() => false);
        expect(hasNoResults || hasZeroRows).toBeTruthy();
    });

    // ========== TC_NO_0585 =====================
    // TC_NO_0585 = Verify clearing the Hotel Code search restores the full hotel list
    // Priority   = Medium
    // =========================================
    test('TC_NO_0585: Verify clearing the Hotel Code search restores the full hotel list', async ({ page }) => {
        await manageHotelsPage.searchHotelByCode('108');
        await expect(manageHotelsPage.getTableBodyRows()).toHaveCount(1);

        await manageHotelsPage.getHotelCodeSearchInput().fill('');
        await page.waitForTimeout(1500);
        await expect(manageHotelsPage.getTableBodyRows().first()).toBeVisible();
        const rowCount = await manageHotelsPage.getTableBodyRows().count();
        expect(rowCount).toBeGreaterThan(1);
    });

    // ========== TC_NO_0587 =====================
    // TC_NO_0587 = Verify the Country filter narrows the hotel list to the selected country
    // Priority   = Medium
    // =========================================
    test('TC_NO_0587: Verify the Country filter narrows the hotel list to the selected country', async ({ page }) => {
        const summaryBefore = (await page.getByText(/Showing \d+ to \d+ of \d+/i).innerText()).trim();

        await manageHotelsPage.selectFilterOption(manageHotelsPage.getCountryFilterCombobox(), /^India$/i);
        await expect(manageHotelsPage.getCountryFilterCombobox()).toHaveText('India');

        const summaryAfter = (await page.getByText(/Showing \d+ to \d+ of \d+/i).innerText()).trim();
        expect(summaryAfter).not.toBe(summaryBefore);

        await manageHotelsPage.getClearFiltersButton().click();
        await page.waitForTimeout(1200);
        await expect(manageHotelsPage.getCountryFilterCombobox()).toHaveText(/All Countries/i);
    });

    // ========== TC_NO_0588 =====================
    // TC_NO_0588 = Verify the Status filter narrows the hotel list to Active-only hotels
    // Priority   = Medium
    // =========================================
    test('TC_NO_0588: Verify the Status filter narrows the hotel list to Active-only hotels', async ({ page }) => {
        const summaryBefore = (await page.getByText(/Showing \d+ to \d+ of \d+/i).innerText()).trim();

        await manageHotelsPage.selectFilterOption(manageHotelsPage.getStatusFilterCombobox(), /^Active$/i);
        await expect(manageHotelsPage.getStatusFilterCombobox()).toHaveText('Active');

        const summaryAfter = (await page.getByText(/Showing \d+ to \d+ of \d+/i).innerText()).trim();
        expect(summaryAfter).not.toBe(summaryBefore);
        // Every row on an Active-filtered page should offer Deactivate, never Reactivate.
        await expect(manageHotelsPage.getRowReactivateButton(manageHotelsPage.getTableBodyRows().first())).toHaveCount(0);

        await manageHotelsPage.getClearFiltersButton().click();
        await page.waitForTimeout(1200);
        await expect(manageHotelsPage.getStatusFilterCombobox()).toHaveText(/All Status/i);
    });

    // ========== TC_NO_0589 =====================
    // TC_NO_0589 = Verify changing items-per-page updates the number of rows shown
    // Priority   = Medium
    // =========================================
    test('TC_NO_0589: Verify changing items-per-page updates the number of rows shown', async ({ page }) => {
        await expect(manageHotelsPage.getTableBodyRows()).toHaveCount(25);

        await manageHotelsPage.selectFilterOption(manageHotelsPage.getItemsPerPageCombobox(), /^10$/);
        await expect(manageHotelsPage.getItemsPerPageCombobox()).toHaveText('10');
        await expect(manageHotelsPage.getTableBodyRows()).toHaveCount(10);
    });

    // ========== TC_NO_0590 =====================
    // TC_NO_0590 = Verify clicking pagination page 2 loads a different set of hotels
    // Priority   = Medium
    // =========================================
    test('TC_NO_0590: Verify clicking pagination page 2 loads a different set of hotels', async ({ page }) => {
        const page2Button = manageHotelsPage.getPaginationPageButton('2');
        const hasPage2 = await page2Button.isVisible().catch(() => false);
        if (!hasPage2) {
            await expect(manageHotelsPage.getPageHeading()).toBeVisible();
            return;
        }

        const firstRowBefore = (await manageHotelsPage.getTableBodyRows().first().locator('td').first().innerText()).trim();
        await page2Button.click();
        await page.waitForTimeout(1200);
        const firstRowAfter = (await manageHotelsPage.getTableBodyRows().first().locator('td').first().innerText()).trim();

        expect(firstRowAfter).not.toBe(firstRowBefore);
        await expect(page.getByText(/Showing 26 to \d+ of \d+/i)).toBeVisible();
    });
});

});

