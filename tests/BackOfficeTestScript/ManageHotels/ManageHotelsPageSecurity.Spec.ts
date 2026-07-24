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

test.describe('Manage Hotels - Security Tests', () => {

    // ========== TC_NO_0586 =====================
    // TC_NO_0586 = Verify restricted user CAN access Manage Hotels page
    // Priority   = High
    // Per TC_NO_0049 (Dashboard), the "Manage Hotels" menu is one of the ones a restricted
    // user IS permitted to see — unlike Manage Reseller / User Management, which are admin-only.
    // =========================================
    test('TC_NO_0586: Verify restricted user CAN access Manage Hotels page', async ({ page }) => {
        await test.step('Login as restricted user', async () => {
            await loginPage.goto();
            await loginPage.login(RESTRICTED_EMAIL, RESTRICTED_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify Manage Hotels menu is visible for restricted user', async () => {
            await expect(dashboardPage.getManageHotelsMenu()).toBeVisible();
        });
        await test.step('Click Manage Hotels menu', async () => {
            await dashboardPage.getManageHotelsMenu().click();
        });
        await test.step('Verify restricted user can access the page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        });
    });

    // ========== TC_NO_0156 =====================
    // TC_NO_0156 = Verify unauthenticated user cannot access Manage Hotels via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0156: Verify unauthenticated user cannot access Manage Hotels via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await test.step('Navigate directly to /backoffice/manage-hotels without login', async () => {
            await newPage.goto('/backoffice/manage-hotels');
        });
        await test.step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/manage-hotels/);
        });

        await context.close();
    });
});

});
