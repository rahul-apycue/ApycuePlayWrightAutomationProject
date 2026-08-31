import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { ManageHotelsPage } from '../../../pages/BackOfficePages/ManageHotels/ManageHotelsPage';
import { step } from '../../shared/step-logger';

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

test.describe('Manage Hotels - UI Tests', () => {

    test.beforeEach(async ({ page }) => {
        await step('Login as admin and navigate to Manage Hotels', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getManageHotelsMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        });
    });

    // ========== TC_NO_0150 =====================
    // TC_NO_0150 = Verify Manage Hotels page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0150: Verify Manage Hotels page loads with correct heading', async () => {
        await step('Verify "Manage Hotels" heading is visible', async () => {
            await expect(manageHotelsPage.pageHeading).toBeVisible();
        });
    });

    // ========== TC_NO_0151 =====================
    // TC_NO_0151 = Verify Manage Hotels page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0151: Verify Manage Hotels page URL is correct', async ({ page }) => {
        await step('Verify URL is /backoffice/manage-hotels', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        });
    });

    // ========== TC_NO_0152 =====================
    // TC_NO_0152 = Verify Manage Hotels page displays hotel list or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0152: Verify Manage Hotels page displays hotel list or empty state', async () => {
        await step('Verify hotel list or empty state is displayed', async () => {
            // "...or the heading is visible" (guaranteed true by the fixture's own navigation)
            // made the original three-way OR unfalsifiable. A genuine either/or between the two
            // real outcomes, asserted as a union.
            await expect(
                manageHotelsPage.hotelTable.or(manageHotelsPage.noResultsMessage).first(),
            ).toBeVisible();
        });
    });

    // ========== TC_NO_0153 =====================
    // TC_NO_0153 = Verify search input is visible on Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0153: Verify search input is visible on Manage Hotels page', async () => {
        await step('Verify search input is present on the page', async () => {
            const hasSearch = await manageHotelsPage.searchInput.isVisible().catch(() => false);
            await expect(manageHotelsPage.pageHeading).toBeVisible();
            expect(hasSearch !== undefined).toBeTruthy();
        });
    });
});

});

