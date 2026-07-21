import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { ManageMediaPage } from '../../../pages/BackOfficePages/ManageMedia/ManageMediaPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('Manage Media Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let manageMediaPage: ManageMediaPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    manageMediaPage = new ManageMediaPage(page);
});

test.describe('Manage Media - Security Tests', () => {

    // ========== TC_NO_0195 =====================
    // TC_NO_0195 = Verify restricted user CAN access Manage Media page
    // Priority   = High
    // =========================================
    test('TC_NO_0195: Verify restricted user CAN access Manage Media page', async ({ page }) => {
        await test.step('Login as restricted user', async () => {
            await loginPage.goto();
            await loginPage.login(RESTRICTED_EMAIL, RESTRICTED_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify Manage Media menu is visible for restricted user', async () => {
            await expect(dashboardPage.getManageMediaMenu()).toBeVisible();
        });
        await test.step('Click Manage Media menu', async () => {
            await dashboardPage.getManageMediaMenu().click();
        });
        await test.step('Verify restricted user can access the page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-media/);
            await manageMediaPage.waitForPageContent(25000);
        });
    });

    // ========== TC_NO_0196 =====================
    // TC_NO_0196 = Verify unauthenticated user cannot access Manage Media via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0196: Verify unauthenticated user cannot access Manage Media via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await test.step('Navigate directly to /backoffice/manage-media without login', async () => {
            await newPage.goto('/backoffice/manage-media');
        });
        await test.step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/manage-media/);
        });

        await context.close();
    });
});

});

