import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { ViewHotelPage } from '../../../pages/BackOfficePages/ViewHotel/ViewHotelPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('View Hotel Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let viewHotelPage: ViewHotelPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    viewHotelPage = new ViewHotelPage(page);
});

test.describe('View Hotel - Security Tests', () => {

    // ========== TC_NO_0187 =====================
    // TC_NO_0187 = Verify restricted user CAN access View Hotel page
    // Priority   = High
    // =========================================
    test('TC_NO_0187: Verify restricted user CAN access View Hotel page', async ({ page }) => {
        await test.step('Login as restricted user', async () => {
            await loginPage.goto();
            await loginPage.login(RESTRICTED_EMAIL, RESTRICTED_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify View Hotel menu is visible for restricted user', async () => {
            await expect(dashboardPage.getViewHotelMenu()).toBeVisible();
        });
        await test.step('Click View Hotel menu', async () => {
            await dashboardPage.getViewHotelMenu().click();
        });
        await test.step('Verify restricted user can access the page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        });
    });

    // ========== TC_NO_0188 =====================
    // TC_NO_0188 = Verify unauthenticated user cannot access View Hotel via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0188: Verify unauthenticated user cannot access View Hotel via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await test.step('Navigate directly to /backoffice/view-hotel without login', async () => {
            await newPage.goto('/backoffice/view-hotel');
        });
        await test.step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/view-hotel/);
        });

        await context.close();
    });
});

});

