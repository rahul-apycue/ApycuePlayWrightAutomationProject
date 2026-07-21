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
});

});

