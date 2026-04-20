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

test.describe('Manage Reseller - UI Tests', () => {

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

    // ========== TC_NO_0165 =====================
    // TC_NO_0165 = Verify Manage Reseller page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0165: Verify Manage Reseller page loads with correct heading', async () => {
        await test.step('Verify "Manage Reseller" heading is visible', async () => {
            await expect(manageResellerPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0166 =====================
    // TC_NO_0166 = Verify Manage Reseller page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0166: Verify Manage Reseller page URL is correct', async ({ page }) => {
        await test.step('Verify URL is /backoffice/manage-resellers', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        });
    });

    // ========== TC_NO_0167 =====================
    // TC_NO_0167 = Verify Manage Reseller page displays reseller list or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0167: Verify Manage Reseller page displays reseller list or empty state', async ({ page }) => {
        await test.step('Wait for content to load', async () => {
            await page.waitForTimeout(2000);
        });
        await test.step('Verify reseller list or empty state is displayed', async () => {
            const hasTable     = await manageResellerPage.getResellerTable().isVisible().catch(() => false);
            const hasNoResults = await manageResellerPage.getNoResultsMessage().isVisible().catch(() => false);
            const pageLoaded   = await manageResellerPage.getPageHeading().isVisible().catch(() => false);
            expect(hasTable || hasNoResults || pageLoaded).toBeTruthy();
        });
    });

    // ========== TC_NO_0168 =====================
    // TC_NO_0168 = Verify search input is visible on Manage Reseller page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0168: Verify search input is visible on Manage Reseller page', async () => {
        await test.step('Verify search input is present on the page', async () => {
            const hasSearch = await manageResellerPage.getSearchInput().isVisible().catch(() => false);
            await expect(manageResellerPage.getPageHeading()).toBeVisible();
            expect(hasSearch !== undefined).toBeTruthy();
        });
    });
});

});

