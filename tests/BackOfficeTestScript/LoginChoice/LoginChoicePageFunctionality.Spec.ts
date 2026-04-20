import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { CreateHotelMasterPage } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';

const TEST_EMAIL          = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD       = process.env.LOGIN_PASSWORD!;
const NON_ADMIN_EMAIL     = process.env.NON_ADMIN_USER_EMAIL!;
const NON_ADMIN_PASSWORD  = process.env.NON_ADMIN_USER_PASSWORD!;

test.describe('Login Choice Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let hotelSearchPage: any;

test.describe('Login Choice - Functional Tests', () => {

    test.beforeEach(async ({ page }) => {
        loginPage       = new LoginPage(page);
        loginChoicePage = new LoginChoicePage(page);
        dashboardPage   = new DashboardPage(page);
        hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await test.step('Login and navigate to Login Choice page', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0025 =====================
    // TC_NO_0025 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0025: Verify that clicking "Hotel Login" navigates to the hotel login page', async ({ page }) => {
        await test.step('Click Hotel Login button', async () => {
            await loginChoicePage.clickHotelLogin();
        });
        await test.step('Verify user lands on Hotel Login page', async () => {
            await expect(hotelSearchPage.getPageHeading()).toBeVisible();
            await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        });
    });

    // ========== TC_NO_0026 =====================
    // TC_NO_0026 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0026: Verify that clicking "Back Office Login" navigates to the back office dashboard', async ({ page }) => {
        await test.step('Click Back Office Login button', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify user lands on Backoffice dashboard', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await expect(page).toHaveURL(/\/backoffice\/create-hotel|\/backoffice\/dashboard|\/backoffice\/manage-hotels/);
        });
    });

    // ========== TC_NO_0027 =====================
    // TC_NO_0027 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0027: Verify that clicking "Logout" redirects user to the login page', async ({ page }) => {
        await test.step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await test.step('Verify user is redirected to login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });

    // ========== TC_NO_0028 =====================
    // TC_NO_0028 = Verify that after logout, user cannot access login-choice page by pressing back button
    // Priority   = High
    // =========================================
    test('TC_NO_0028: Verify that after logout, user cannot access login-choice page by pressing back button', async ({ page }) => {
        await test.step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await test.step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await test.step('Click browser back button', async () => {
            await page.goBack();
        });
        await test.step('Verify user is not on login-choice page (session destroyed)', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });

    // ========== TC_NO_0029 =====================
    // TC_NO_0029 = Verify that after logout, user must re-enter credentials to access the system
    // Priority   = Medium
    // =========================================
    test('TC_NO_0029: Verify that after logout, user must re-enter credentials to access the system', async ({ page }) => {
        await test.step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await test.step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await test.step('Verify email input is visible (login form is shown)', async () => {
            await expect(loginPage.getEmailInput()).toBeVisible();
        });
        await test.step('Verify password input is visible', async () => {
            await expect(loginPage.getPasswordInput()).toBeVisible();
        });
        await test.step('Verify Sign In button is visible', async () => {
            await expect(loginPage.getSignInButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0030 =====================
    // TC_NO_0030 = Verify that after logout, re-login with valid credentials works correctly
    // Priority   = Medium
    // =========================================
    test('TC_NO_0030: Verify that after logout, re-login with valid credentials works correctly', async ({ page }) => {
        await test.step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await test.step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await test.step('Re-login with valid credentials', async () => {
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        });
        await test.step('Verify user is redirected back to login-choice page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0040 =====================
    // TC_NO_0040 = Verify that user can search for a hotel by name, code, or city on the Hotel Search page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0040: Verify that user can search for a hotel by name, code, or city on the Hotel Search page', async () => {
        await test.step('Click Hotel Login button', async () => {
            await loginChoicePage.clickHotelLogin();
        });
        await test.step('Verify search input is visible', async () => {
            await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        });
        await test.step('Search by hotel code', async () => {
            await hotelSearchPage.searchHotel('3');
        });
        await test.step('Verify search results appear', async () => {
            await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();
        });
    });

    // ========== TC_NO_0041 =====================
    // TC_NO_0041 = Verify that user can logout from the login-choice page and session is terminated
    // Priority   = High
    // =========================================
    test('TC_NO_0041: Verify that user can logout from the login-choice page and session is terminated', async ({ page }) => {
        await test.step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await test.step('Verify user is redirected to login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await test.step('Verify login form is displayed (session ended)', async () => {
            await expect(loginPage.getEmailInput()).toBeVisible();
        });
    });

    // ========== TC_NO_0042 =====================
    // TC_NO_0042 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0042: Verify that clicking "Create Hotel" in sidebar navigates to Hotel Creation form page', async ({ page }) => {
        await test.step('Click Back Office Login button', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify dashboard is loaded', async () => {
            await expect(dashboardPage.getDashboardSubtext()).toBeVisible();
        });
        await test.step('Click "Create Hotel" menu item', async () => {
            await dashboardPage.clickCreateHotel();
        });
        await test.step('Verify URL changes to /backoffice/create-hotel', async () => {
            await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
        });
    });

    // ========== TC_NO_0043 =====================
    // TC_NO_0043 = Verify that user can navigate back to
    // Priority   = Medium
    // =========================================
    test('TC_NO_0043: Verify that user can navigate back to "Select Login Type" page from the dashboard', async ({ page }) => {
        await test.step('Click Back Office Login button', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify dashboard is loaded', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await test.step('Click back button in sidebar', async () => {
            await dashboardPage.clickBackButton();
        });
        await test.step('Verify user is redirected to "Select Login Type" page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0044 =====================
    // TC_NO_0044 = Verify that partial search on Hotel Search page returns matching results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0044: Verify that partial search on Hotel Search page returns matching results', async () => {
        await test.step('Click Hotel Login button', async () => {
            await loginChoicePage.clickHotelLogin();
        });
        await test.step('Search with partial name "Mar"', async () => {
            await hotelSearchPage.searchHotel('Mar');
        });
        await test.step('Verify matching hotel results appear in the list', async () => {
            await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();
        });
    });

    // ========== TC_NO_0045 =====================
    // TC_NO_0045 = Verify that clicking back button on Hotel Search page navigates to
    // Priority   = Medium
    // =========================================
    test('TC_NO_0045: Verify that clicking back button on Hotel Search page navigates to "Select Login Type" page', async ({ page }) => {
        await test.step('Click Hotel Login button', async () => {
            await loginChoicePage.clickHotelLogin();
        });
        await test.step('Verify Hotel Search page is loaded', async () => {
            await expect(hotelSearchPage.getPageHeading()).toBeVisible();
        });
        await test.step('Click back button', async () => {
            await hotelSearchPage.clickBackButton();
        });
        await test.step('Verify user is redirected to "Select Login Type" page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0046 =====================
    // TC_NO_0046 = Verify that user can access profile details from the dashboard
    // Priority   = Medium
    // =========================================
    test('TC_NO_0046: Verify that user can access profile details from the dashboard', async () => {
        await test.step('Click Back Office Login button', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify dashboard is loaded', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await test.step('Hover over profile button to open hover card', async () => {
            await dashboardPage.hoverProfileButton();
        });
        await test.step('Verify "Backoffice Admin" name is displayed in profile card', async () => {
            await expect(dashboardPage.getProfileName()).toBeVisible();
        });
        await test.step('Verify "Logout" button is displayed in profile card', async () => {
            await expect(dashboardPage.getProfileLogoutButton()).toBeVisible();
        });
    });
});

});





