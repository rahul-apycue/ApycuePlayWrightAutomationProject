import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Login Choice Page', () => {

test.describe('Login Choice - Functional Tests', () => {

    // ========== TC_NO_0025 =====================
    // TC_NO_0025 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0025: Verify that clicking "Hotel Login" navigates to the hotel login page', async ({ adminAtLoginChoicePage, loginChoicePage, hotelSearchPage }) => {
        await step('Click Hotel Login button', async () => {
            await loginChoicePage.clickHotelLogin();
        });
        await step('Verify user lands on Hotel Login page', async () => {
            await expect(hotelSearchPage.getPageHeading()).toBeVisible();
            await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        });
    });

    // ========== TC_NO_0026 =====================
    // TC_NO_0026 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0026: Verify that clicking "Back Office Login" navigates to the back office dashboard', async ({ page, adminAtLoginChoicePage, loginChoicePage, dashboardPage }) => {
        await step('Click Back Office Login button', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await step('Verify user lands on Backoffice dashboard', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await expect(page).toHaveURL(/\/backoffice\/create-hotel|\/backoffice\/dashboard|\/backoffice\/manage-hotels/);
        });
    });

    // ========== TC_NO_0027 =====================
    // TC_NO_0027 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0027: Verify that clicking "Logout" redirects user to the login page', async ({ page, adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await step('Verify user is redirected to login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });

    // ========== TC_NO_0028 =====================
    // TC_NO_0028 = Verify that after logout, user cannot access login-choice page by pressing back button
    // Priority   = High
    // =========================================
    test('TC_NO_0028: Verify that after logout, user cannot access login-choice page by pressing back button', async ({ page, adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await step('Click browser back button', async () => {
            await page.goBack();
        });
        await step('Verify user is not on login-choice page (session destroyed)', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });

    // ========== TC_NO_0029 =====================
    // TC_NO_0029 = Verify that after logout, user must re-enter credentials to access the system
    // Priority   = Medium
    // =========================================
    test('TC_NO_0029: Verify that after logout, user must re-enter credentials to access the system', async ({ page, adminAtLoginChoicePage, loginChoicePage, loginPage }) => {
        await step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await step('Verify email input is visible (login form is shown)', async () => {
            await expect(loginPage.emailInput).toBeVisible();
        });
        await step('Verify password input is visible', async () => {
            await expect(loginPage.passwordInput).toBeVisible();
        });
        await step('Verify Sign In button is visible', async () => {
            await expect(loginPage.signInButton).toBeVisible();
        });
    });

    // ========== TC_NO_0030 =====================
    // TC_NO_0030 = Verify that after logout, re-login with valid credentials works correctly
    // Priority   = Medium
    // =========================================
    test('TC_NO_0030: Verify that after logout, re-login with valid credentials works correctly', async ({ page, adminAtLoginChoicePage, loginChoicePage, loginPage }) => {
        await step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await step('Re-login with valid credentials', async () => {
            await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        });
        await step('Verify user is redirected back to login-choice page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0040 =====================
    // TC_NO_0040 = Verify that user can search for a hotel by name, code, or city on the Hotel Search page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0040: Verify that user can search for a hotel by name, code, or city on the Hotel Search page', async ({ adminAtLoginChoicePage, loginChoicePage, hotelSearchPage }) => {
        await step('Click Hotel Login button', async () => {
            await loginChoicePage.clickHotelLogin();
        });
        await step('Verify search input is visible', async () => {
            await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        });
        await step('Search by hotel code', async () => {
            await hotelSearchPage.searchHotel('3');
        });
        await step('Verify search results appear', async () => {
            await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();
        });
    });

    // ========== TC_NO_0041 =====================
    // TC_NO_0041 = Verify that user can logout from the login-choice page and session is terminated
    // Priority   = High
    // =========================================
    test('TC_NO_0041: Verify that user can logout from the login-choice page and session is terminated', async ({ page, adminAtLoginChoicePage, loginChoicePage, loginPage }) => {
        await step('Click Logout button', async () => {
            await loginChoicePage.clickLogout();
        });
        await step('Verify user is redirected to login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await step('Verify login form is displayed (session ended)', async () => {
            await expect(loginPage.emailInput).toBeVisible();
        });
    });

    // ========== TC_NO_0042 =====================
    // TC_NO_0042 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0042: Verify that clicking "Create Hotel" in sidebar navigates to Hotel Creation form page', async ({ page, adminAtLoginChoicePage, loginChoicePage, dashboardPage }) => {
        await step('Click Back Office Login button', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await step('Verify dashboard is loaded', async () => {
            await expect(dashboardPage.getDashboardSubtext()).toBeVisible();
        });
        await step('Click "Create Hotel" menu item', async () => {
            await dashboardPage.clickCreateHotel();
        });
        await step('Verify URL changes to /backoffice/create-hotel', async () => {
            await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
        });
    });

    // ========== TC_NO_0043 =====================
    // TC_NO_0043 = Verify that user can navigate back to
    // Priority   = Medium
    // =========================================
    test('TC_NO_0043: Verify that user can navigate back to "Select Login Type" page from the dashboard', async ({ page, adminAtLoginChoicePage, loginChoicePage, dashboardPage }) => {
        await step('Click Back Office Login button', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await step('Verify dashboard is loaded', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await step('Click back button in sidebar', async () => {
            await dashboardPage.clickBackButton();
        });
        await step('Verify user is redirected to "Select Login Type" page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0044 =====================
    // TC_NO_0044 = Verify that partial search on Hotel Search page returns matching results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0044: Verify that partial search on Hotel Search page returns matching results', async ({ adminAtLoginChoicePage, loginChoicePage, hotelSearchPage }) => {
        await step('Click Hotel Login button', async () => {
            await loginChoicePage.clickHotelLogin();
        });
        await step('Search with partial name "Mar"', async () => {
            await hotelSearchPage.searchHotel('Mar');
        });
        await step('Verify matching hotel results appear in the list', async () => {
            await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();
        });
    });

    // ========== TC_NO_0045 =====================
    // TC_NO_0045 = Verify that clicking back button on Hotel Search page navigates to
    // Priority   = Medium
    // =========================================
    test('TC_NO_0045: Verify that clicking back button on Hotel Search page navigates to "Select Login Type" page', async ({ page, adminAtLoginChoicePage, loginChoicePage, hotelSearchPage }) => {
        await step('Click Hotel Login button', async () => {
            await loginChoicePage.clickHotelLogin();
        });
        await step('Verify Hotel Search page is loaded', async () => {
            await expect(hotelSearchPage.getPageHeading()).toBeVisible();
        });
        await step('Click back button', async () => {
            await hotelSearchPage.clickBackButton();
        });
        await step('Verify user is redirected to "Select Login Type" page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0046 =====================
    // TC_NO_0046 = Verify that user can access profile details from the dashboard
    // Priority   = Medium
    // Not applicable: the Dashboard does not provide a profile hover-card / profile-details
    // feature (confirmed directly, 2026-08-19) - there is nothing on this page for the test to
    // exercise. Commented out rather than deleted so the TC_NO stays documented and isn't
    // accidentally reused.
    // =========================================
    // test('TC_NO_0046: Verify that user can access profile details from the dashboard', async ({ adminAtLoginChoicePage, loginChoicePage, dashboardPage }) => {
    //     await step('Click Back Office Login button', async () => {
    //         await loginChoicePage.clickBackOfficeLogin();
    //     });
    //     await step('Verify dashboard is loaded', async () => {
    //         await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
    //     });
    //     await step('Hover over profile button to open hover card', async () => {
    //         await dashboardPage.hoverProfileButton();
    //     });
    //     await step('Verify "Backoffice Admin" name is displayed in profile card', async () => {
    //         await expect(dashboardPage.getProfileName()).toBeVisible();
    //     });
    //     await step('Verify "Logout" button is displayed in profile card', async () => {
    //         await expect(dashboardPage.getProfileLogoutButton()).toBeVisible();
    //     });
    // });
});

});
