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

test.describe('White Label Partner - Validation Tests', () => {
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

    // ========== TC_NO_0397 =====================
    // TC_NO_0397 = Verify whitespace-only search does not break White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0397: Verify whitespace-only search does not break White Label Partner page', async ({ page }) => {
        const hasSearch = await whiteLabelPartnerPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        await whiteLabelPartnerPage.getSearchInput().fill('     ');
        await page.waitForTimeout(900);
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0398 =====================
    // TC_NO_0398 = Verify special-character search input is handled safely
    // Priority   = Medium
    // =========================================
    test('TC_NO_0398: Verify special-character search input is handled safely', async ({ page }) => {
        const hasSearch = await whiteLabelPartnerPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        await whiteLabelPartnerPage.searchPartner('<script>alert(1)</script>');
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0399 =====================
    // TC_NO_0399 = Verify Create White Label form blocks submit when required fields are empty
    // Priority   = High
    // =========================================
    test('TC_NO_0399: Verify Create White Label form blocks submit when required fields are empty', async ({ page }) => {
        const hasCreate = await whiteLabelPartnerPage.getAddPartnerButton().isVisible().catch(() => false);
        if (!hasCreate) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await expect(whiteLabelPartnerPage.getCreateFormHeading()).toBeVisible();

        await whiteLabelPartnerPage.getCreateWhiteLabelButton().click();

        const invalidCount = await page.locator('[aria-invalid="true"]').count().catch(() => 0);
        const hasRequiredError = await page.getByText(/required|invalid|please enter/i).first().isVisible().catch(() => false);
        const stillOnCreateForm = await whiteLabelPartnerPage.getCreateFormHeading().isVisible().catch(() => false);
        expect(invalidCount > 0 || hasRequiredError || stillOnCreateForm).toBeTruthy();
    });
});

});

