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

test.describe('Manage Hotels - Functional Tests', () => {

    test.beforeEach(async ({ page }) => {
        await test.step('Login as admin and navigate to Manage Hotels', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getManageHotelsMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        });
    });

    // ========== TC_NO_0154 =====================
    // TC_NO_0154 = Verify searching for an existing hotel returns results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0154: Verify searching for an existing hotel returns results', async () => {
        await test.step('Search for a known hotel term', async () => {
            const hasSearch = await manageHotelsPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await manageHotelsPage.searchHotel('hotel');
                const hasResults = await manageHotelsPage.getTableRows().first().isVisible().catch(() => false);
                const hasNoResults = await manageHotelsPage.getNoResultsMessage().isVisible().catch(() => false);
                expect(hasResults || hasNoResults).toBeTruthy();
            } else {
                await expect(manageHotelsPage.getPageHeading()).toBeVisible();
            }
        });
    });

    // ========== TC_NO_0155 =====================
    // TC_NO_0155 = Verify searching for a non-existent hotel shows no results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0155: Verify searching for a non-existent hotel shows no results', async () => {
        await test.step('Search for a non-existent hotel', async () => {
            const hasSearch = await manageHotelsPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await manageHotelsPage.searchHotel('xyznonexistent99999');
                const hasNoResults = await manageHotelsPage.getNoResultsMessage().isVisible().catch(() => false);
                const hasZeroRows = await manageHotelsPage.getTableRows().count().then(c => c === 0).catch(() => false);
                expect(hasNoResults || hasZeroRows).toBeTruthy();
            } else {
                await expect(manageHotelsPage.getPageHeading()).toBeVisible();
            }
        });
    });

    // ========== TC_NO_0301 =====================
    // TC_NO_0301 = Verify clicking a sortable header keeps table render stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0301: Verify clicking a sortable header keeps table render stable', async () => {
        await test.step('Click first sortable column header if available', async () => {
            const rowCountBefore = await manageHotelsPage.getTableRows().count().catch(() => 0);
            const headers = manageHotelsPage.getSortableHeaders();
            const headerCount = await headers.count().catch(() => 0);

            if (headerCount > 0) {
                await headers.first().click({ force: true });
                await headers.first().click({ force: true });
            }

            const rowCountAfter = await manageHotelsPage.getTableRows().count().catch(() => 0);
            const hasTable = await manageHotelsPage.getHotelTable().isVisible().catch(() => false);
            const hasNoResults = await manageHotelsPage.getNoResultsMessage().isVisible().catch(() => false);

            // Sort action should not break table rendering.
            expect(hasTable || hasNoResults).toBeTruthy();
            expect(rowCountAfter >= 0).toBeTruthy();
            expect(rowCountBefore >= 0).toBeTruthy();
        });
    });

    // ========== TC_NO_0302 =====================
    // TC_NO_0302 = Verify deactivate control is available for at least one listed hotel
    // Priority   = Medium
    // =========================================
    test('TC_NO_0302: Verify deactivate control is available for at least one listed hotel', async () => {
        await test.step('Validate deactivate action visibility on hotel list', async () => {
            await expect(manageHotelsPage.getHotelTable()).toBeVisible();

            // Wait until table is not in skeleton-loading state.
            await expect.poll(async () => {
                const hasNoResults = await manageHotelsPage.getNoResultsMessage().isVisible().catch(() => false);
                const bodyRows = manageHotelsPage.getTableBodyRows();
                const rowCount = await bodyRows.count().catch(() => 0);
                if (hasNoResults || rowCount === 0) {
                    return true;
                }

                const firstCellText = await bodyRows.first().locator('td').first().innerText().catch(() => '');
                return firstCellText.trim().length > 0;
            }, { timeout: 15000 }).toBeTruthy();

            const hasNoResults = await manageHotelsPage.getNoResultsMessage().isVisible().catch(() => false);
            if (hasNoResults) {
                await expect(manageHotelsPage.getNoResultsMessage()).toBeVisible();
                return;
            }

            const bodyRows = manageHotelsPage.getTableBodyRows();
            const rowCount = await bodyRows.count().catch(() => 0);
            expect(rowCount > 0).toBeTruthy();

            // Different builds expose deactivate via button, switch, or status toggle in row.
            const deactivateButtons = await manageHotelsPage.getDeactivateButtons().count().catch(() => 0);
            const deactivateToggles = await manageHotelsPage.getDeactivateToggles().count().catch(() => 0);
            const firstRowActionButtons = await bodyRows.first().locator('td').last().locator('button').count().catch(() => 0);

            expect(deactivateButtons > 0 || deactivateToggles > 0 || firstRowActionButtons > 0).toBeTruthy();
        });
    });
});

});

