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

test.describe('View Hotel - Navigation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getViewHotelMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        await viewHotelPage.waitForListContent(25000);
    });

    // ========== TC_NO_0400 =====================
    // TC_NO_0400 = Verify dashboard View Hotel menu navigates to /backoffice/view-hotel
    // Priority   = Medium
    // =========================================
    test('TC_NO_0400: Verify dashboard View Hotel menu navigates to /backoffice/view-hotel', async ({ page }) => {
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        await expect(viewHotelPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0401 =====================
    // TC_NO_0401 = Verify browser back and forward keep View Hotel route stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0401: Verify browser back and forward keep View Hotel route stable', async ({ page }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
    });

    // ========== TC_NO_0402 =====================
    // TC_NO_0402 = Verify refresh keeps authenticated user on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0402: Verify refresh keeps authenticated user on View Hotel page', async ({ page }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        await expect(viewHotelPage.getPageHeading()).toBeVisible();
    });
});

});

