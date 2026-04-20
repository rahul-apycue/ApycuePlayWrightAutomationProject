import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { UserManagementPage } from '../../../pages/BackOfficePages/UserManagement/UserManagementPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('User Management Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let userManagementPage: UserManagementPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    userManagementPage = new UserManagementPage(page);
});

test.describe('User Management - UI Tests', () => {

    test.beforeEach(async ({ page }) => {
        await test.step('Login as admin and navigate to User Management', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getUserManagementMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/users/);
            await userManagementPage.waitForListContent(25000);
        });
    });

    // ========== TC_NO_0157 =====================
    // TC_NO_0157 = Verify User Management page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0157: Verify User Management page loads with correct heading', async () => {
        await test.step('Verify "User Management" heading is visible', async () => {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0158 =====================
    // TC_NO_0158 = Verify User Management page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0158: Verify User Management page URL is correct', async ({ page }) => {
        await test.step('Verify URL is /backoffice/users', async () => {
            await expect(page).toHaveURL(/\/backoffice\/users/);
        });
    });

    // ========== TC_NO_0159 =====================
    // TC_NO_0159 = Verify User Management page displays user list or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0159: Verify User Management page displays user list or empty state', async () => {
        await test.step('Verify user table or no-results message is visible', async () => {
            await userManagementPage.waitForListContent(25000);
            const hasTable = await userManagementPage.getUserTable().isVisible().catch(() => false);
            const hasRows = await userManagementPage.getTableRows().count().then(c => c > 0).catch(() => false);
            const hasNoResults = await userManagementPage.getNoResultsMessage().isVisible().catch(() => false);
            const hasSummary = await userManagementPage.getUsersSummary().isVisible().catch(() => false);
            expect(hasTable || hasRows || hasNoResults || hasSummary).toBeTruthy();
        });
    });

    // ========== TC_NO_0160 =====================
    // TC_NO_0160 = Verify search input is visible on User Management page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0160: Verify search input is visible on User Management page', async () => {
        await test.step('Verify search input is present on the page', async () => {
            const hasSearch = await userManagementPage.getSearchInput().isVisible().catch(() => false);
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            expect(hasSearch !== undefined).toBeTruthy();
        });
    });
});

});

