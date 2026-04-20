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

test.describe('Login Choice - Navigation Tests', () => {

    // ========== TC_NO_0037 =====================
    // TC_NO_0037 = Verify that admin user is redirected to Back Office Dashboard with all sidebar menu items visible
    // Priority   = Medium
    // =========================================
    test('TC_NO_0037: Verify that admin user is redirected to Back Office Dashboard with all sidebar menu items visible', async ({ page }) => {
        loginPage       = new LoginPage(page);
        loginChoicePage = new LoginChoicePage(page);
        dashboardPage   = new DashboardPage(page);
        await test.step('Login as admin user', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Click Back Office Login button', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify dashboard welcome heading is visible', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await test.step('Verify "Create Hotel" menu is visible', async () => {
            await expect(dashboardPage.getCreateHotelMenu()).toBeVisible();
        });
        await test.step('Verify "Manage Hotels" menu is visible', async () => {
            await expect(dashboardPage.getManageHotelsMenu()).toBeVisible();
        });
        await test.step('Verify "User Management" menu is visible', async () => {
            await expect(dashboardPage.getUserManagementMenu()).toBeVisible();
        });
        await test.step('Verify "Manage Reseller" menu is visible', async () => {
            await expect(dashboardPage.getManageResellerMenu()).toBeVisible();
        });
        await test.step('Verify "White Label Partner" menu is visible', async () => {
            await expect(dashboardPage.getWhiteLabelPartnerMenu()).toBeVisible();
        });
        await test.step('Verify "View Hotel" menu is visible', async () => {
            await expect(dashboardPage.getViewHotelMenu()).toBeVisible();
        });
        await test.step('Verify "Manage Media" menu is visible', async () => {
            await expect(dashboardPage.getManageMediaMenu()).toBeVisible();
        });
        await test.step('Verify "Task Status" menu is visible', async () => {
            await expect(dashboardPage.getTaskStatusMenu()).toBeVisible();
        });
    });

    // ========== TC_NO_0038 =====================
    // TC_NO_0038 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0038: Verify that clicking "Hotel Login" redirects to hotel search page with search bar visible', async ({ page }) => {
        loginPage       = new LoginPage(page);
        loginChoicePage = new LoginChoicePage(page);
        hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await test.step('Login as admin user', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Click Hotel Login button', async () => {
            await loginChoicePage.clickHotelLogin();
        });
        await test.step('Verify "Hotel Login" heading is visible', async () => {
            await expect(hotelSearchPage.getPageHeading()).toBeVisible();
        });
        await test.step('Verify "Search by name, code, or city" subtext is visible', async () => {
            await expect(hotelSearchPage.getPageSubtext()).toBeVisible();
        });
        await test.step('Verify search input is visible', async () => {
            await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        });
    });

    // ========== TC_NO_0039 =====================
    // TC_NO_0039 = Verify that non-admin user only sees menus that match their privilege-storage
    // Priority   = Medium
    // =========================================
    test('TC_NO_0039: Verify that non-admin user only sees menus that match their privilege-storage', async ({ page }) => {
        loginPage       = new LoginPage(page);
        loginChoicePage = new LoginChoicePage(page);
        dashboardPage   = new DashboardPage(page);

        // Maps each privilege key â†’ the dashboard menu getter
        // If the user has the privilege â†’ menu must be visible
        // If not â†’ menu must not be visible
        const privilegeMenuMap: Record<string, () => ReturnType<DashboardPage['getManageHotelsMenu']>> = {
            'hotel.manage':      () => dashboardPage.getManageHotelsMenu(),
            'whitelabel.manage': () => dashboardPage.getWhiteLabelPartnerMenu(),
            'hotel.view':        () => dashboardPage.getViewHotelMenu(),
            'media.manage':      () => dashboardPage.getManageMediaMenu(),
            'task.status':       () => dashboardPage.getTaskStatusMenu(),
            'user.manage':       () => dashboardPage.getUserManagementMenu(),
            'reseller.manage':   () => dashboardPage.getManageResellerMenu(),
        };

        await test.step('Login as non-admin user', async () => {
            await loginPage.goto();
            await loginPage.login(NON_ADMIN_EMAIL, NON_ADMIN_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Click Back Office Login button', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify dashboard is loaded', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });

        // Read actual privileges from localStorage â€” no hardcoded expected values
        let grantedPrivileges: string[] = [];
        await test.step('Read privilege-storage from localStorage', async () => {
            const raw = await page.evaluate(() => localStorage.getItem('privilege-storage'));
            expect(raw, 'privilege-storage must exist in localStorage').not.toBeNull();
            const parsed = JSON.parse(raw!);
            grantedPrivileges = parsed?.state?.backofficePrivileges?.privileges ?? [];
            console.log('Granted privileges from localStorage:', grantedPrivileges);
        });

        // Dynamically verify each known menu against actual localStorage privileges
        for (const [privilege, getMenu] of Object.entries(privilegeMenuMap)) {
            const hasPrivilege = grantedPrivileges.includes(privilege);
            if (hasPrivilege) {
                await test.step(`Verify "${privilege}" menu IS visible (privilege granted)`, async () => {
                    await expect(getMenu()).toBeVisible();
                });
            } else {
                await test.step(`Verify "${privilege}" menu is NOT visible (privilege not granted)`, async () => {
                    await expect(getMenu()).not.toBeVisible();
                });
            }
        }
    });
});

});





