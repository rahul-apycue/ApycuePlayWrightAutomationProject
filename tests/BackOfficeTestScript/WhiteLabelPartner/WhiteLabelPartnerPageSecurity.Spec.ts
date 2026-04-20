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

test.describe('White Label Partner - Security Tests', () => {

    // ========== TC_NO_0179 =====================
    // TC_NO_0179 = Verify restricted user CAN access White Label Partner page
    // Priority   = High
    // =========================================
    test('TC_NO_0179: Verify restricted user CAN access White Label Partner page', async ({ page }) => {
        await test.step('Login as restricted user', async () => {
            await loginPage.goto();
            await loginPage.login(RESTRICTED_EMAIL, RESTRICTED_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify White Label Partner menu is visible for restricted user', async () => {
            await expect(dashboardPage.getWhiteLabelPartnerMenu()).toBeVisible();
        });
        await test.step('Click White Label Partner menu', async () => {
            await dashboardPage.getWhiteLabelPartnerMenu().click();
        });
        await test.step('Verify restricted user can access the page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/white-label/);
        });
    });

    // ========== TC_NO_0180 =====================
    // TC_NO_0180 = Verify unauthenticated user cannot access White Label Partner via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0180: Verify unauthenticated user cannot access White Label Partner via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await test.step('Navigate directly to /backoffice/white-label without login', async () => {
            await newPage.goto('/backoffice/white-label-partner');
        });
        await test.step('Verify unauthenticated user cannot access White Label Partner experience', async () => {
            const redirectedToLogin = /\/login/.test(newPage.url());
            const has404 = await newPage.getByText(/404|Page Not Found/i).isVisible().catch(() => false);
            const hasProtectedHeading = await newPage.getByRole('heading', { name: /Manage White Labels|White Label Partner/i }).isVisible().catch(() => false);
            expect(redirectedToLogin || has404 || !hasProtectedHeading).toBeTruthy();
        });

        await context.close();
    });
});

});

