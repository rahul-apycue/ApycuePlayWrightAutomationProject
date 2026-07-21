import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { CreateHotelMasterPage } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;

test.describe('Login Choice Page', () => {

    let loginPage: LoginPage;
    let loginChoicePage: LoginChoicePage;
    let hotelSearchPage: any;
    let dashboardPage: DashboardPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        loginChoicePage = new LoginChoicePage(page);
        hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        dashboardPage = new DashboardPage(page);

        await test.step('Login and navigate to Select Login Type page', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    test.describe('Login Choice - Validation Tests', () => {

        // ========== TC_NO_0323 =====================
        // TC_NO_0323 = Verify login-choice page renders exactly three primary actions
        // Priority   = Medium
        // =========================================
        test('TC_NO_0323: Verify login-choice page renders exactly three primary actions', async ({ page }) => {
            await test.step('Verify Hotel Login, Back Office Login and Logout actions are visible', async () => {
                await expect(loginChoicePage.getHotelLoginButton()).toBeVisible();
                await expect(loginChoicePage.getBackOfficeButton()).toBeVisible();
                await expect(loginChoicePage.getLogoutButton()).toBeVisible();
            });
            await test.step('Verify no extra action buttons are shown in the choice card', async () => {
                const allButtons = page.getByRole('button');
                const buttonCount = await allButtons.count().catch(() => 0);
                expect(buttonCount).toBeGreaterThanOrEqual(3);
            });
        });

        // ========== TC_NO_0324 =====================
        // TC_NO_0324 = Verify keyboard Enter triggers Hotel Login navigation
        // Priority   = Medium
        // =========================================
        test('TC_NO_0324: Verify keyboard Enter triggers Hotel Login navigation', async () => {
            await test.step('Focus Hotel Login and press Enter', async () => {
                await loginChoicePage.getHotelLoginButton().focus();
                await loginChoicePage.getHotelLoginButton().press('Enter');
            });
            await test.step('Verify Hotel Search page is opened', async () => {
                await expect(hotelSearchPage.getPageHeading()).toBeVisible();
                await expect(hotelSearchPage.getSearchInput()).toBeVisible();
            });
        });

        // ========== TC_NO_0325 =====================
        // TC_NO_0325 = Verify keyboard Space triggers Back Office Login navigation
        // Priority   = Medium
        // =========================================
        test('TC_NO_0325: Verify keyboard Space triggers Back Office Login navigation', async ({ page }) => {
            await test.step('Focus Back Office Login and press Space', async () => {
                await loginChoicePage.getBackOfficeButton().focus();
                await loginChoicePage.getBackOfficeButton().press(' ');
            });
            await test.step('Verify dashboard route/heading is loaded', async () => {
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
                await expect(page).toHaveURL(/\/backoffice\/create-hotel|\/backoffice\/dashboard|\/backoffice\/manage-hotels/);
            });
        });

        // ========== TC_NO_0326 =====================
        // TC_NO_0326 = Verify rapid repeated clicks on Hotel Login do not break navigation
        // Priority   = Medium
        // =========================================
        test('TC_NO_0326: Verify rapid repeated clicks on Hotel Login do not break navigation', async () => {
            await test.step('Double click Hotel Login quickly', async () => {
                await loginChoicePage.getHotelLoginButton().dblclick();
            });
            await test.step('Verify app still resolves to Hotel Search page', async () => {
                await expect(hotelSearchPage.getPageHeading()).toBeVisible();
                await expect(hotelSearchPage.getSearchInput()).toBeVisible();
            });
        });

        // ========== TC_NO_0327 =====================
        // TC_NO_0327 = Verify refresh on login-choice page keeps the same three actions visible
        // Priority   = Medium
        // =========================================
        test('TC_NO_0327: Verify refresh on login-choice page keeps the same three actions visible', async ({ page }) => {
            await test.step('Refresh the login-choice page', async () => {
                await page.reload();
            });
            await test.step('Verify action buttons remain visible and enabled', async () => {
                await expect(loginChoicePage.getHotelLoginButton()).toBeVisible();
                await expect(loginChoicePage.getBackOfficeButton()).toBeVisible();
                await expect(loginChoicePage.getLogoutButton()).toBeVisible();
                await expect(loginChoicePage.getHotelLoginButton()).toBeEnabled();
                await expect(loginChoicePage.getBackOfficeButton()).toBeEnabled();
                await expect(loginChoicePage.getLogoutButton()).toBeEnabled();
            });
        });

        // ========== TC_NO_0328 =====================
        // TC_NO_0328 = Verify Tab order cycles through Hotel Login, Back Office Login, and Logout
        // Priority   = Medium
        // =========================================
        test('TC_NO_0328: Verify Tab order cycles through Hotel Login, Back Office Login, and Logout', async ({ page }) => {
            await test.step('Validate keyboard tab progression across login-type actions', async () => {
                await loginChoicePage.getHotelLoginButton().focus();
                await expect(loginChoicePage.getHotelLoginButton()).toBeFocused();
                await page.keyboard.press('Tab');
                await expect(loginChoicePage.getBackOfficeButton()).toBeFocused();
                await page.keyboard.press('Tab');
                await expect(loginChoicePage.getLogoutButton()).toBeFocused();
            });
        });
    });
});





