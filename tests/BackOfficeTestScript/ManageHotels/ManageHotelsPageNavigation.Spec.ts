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

test.describe('Manage Hotels - Navigation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getManageHotelsMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
    });

    // ========== TC_NO_0579 =====================
    // TC_NO_0579 = Verify dashboard menu navigates to Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0579: Verify dashboard menu navigates to Manage Hotels page', async ({ page }) => {
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0580 =====================
    // TC_NO_0580 = Verify browser back and forward keep route stable for Manage Hotels
    // Priority   = Medium
    // =========================================
    test('TC_NO_0580: Verify browser back and forward keep route stable for Manage Hotels', async ({ page }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
    });

    // ========== TC_NO_0581 =====================
    // TC_NO_0581 = Verify refresh keeps authenticated user on Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0581: Verify refresh keeps authenticated user on Manage Hotels page', async ({ page }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.getPageHeading()).toBeVisible();
    });
});

});

