import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { WhiteLabelPartnerPage } from '../../../pages/BackOfficePages/WhiteLabelPartner/WhiteLabelPartnerPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('White Label Partner Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let whiteLabelPartnerPage: WhiteLabelPartnerPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    whiteLabelPartnerPage = new WhiteLabelPartnerPage(page);
});

test.describe('White Label Partner - Navigation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getWhiteLabelPartnerMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await whiteLabelPartnerPage.waitForListContent(25000);
    });

    // ========== TC_NO_0394 =====================
    // TC_NO_0394 = Verify dashboard menu navigates to White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0394: Verify dashboard menu navigates to White Label Partner page', async ({ page }) => {
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0395 =====================
    // TC_NO_0395 = Verify browser back and forward keep route stable for White Label Partner
    // Priority   = Medium
    // =========================================
    test('TC_NO_0395: Verify browser back and forward keep route stable for White Label Partner', async ({ page }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
    });

    // ========== TC_NO_0396 =====================
    // TC_NO_0396 = Verify refresh keeps authenticated user on White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0396: Verify refresh keeps authenticated user on White Label Partner page', async ({ page }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
    });
});

});

