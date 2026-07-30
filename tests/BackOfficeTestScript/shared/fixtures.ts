import { test as base, expect, Page } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { ManageHotelsPage } from '../../../pages/BackOfficePages/ManageHotels/ManageHotelsPage';
import { ManageMediaPage } from '../../../pages/BackOfficePages/ManageMedia/ManageMediaPage';
import { ManageResellerPage } from '../../../pages/BackOfficePages/ManageReseller/ManageResellerPage';
import { UserManagementPage } from '../../../pages/BackOfficePages/UserManagement/UserManagementPage';
import { ViewHotelPage } from '../../../pages/BackOfficePages/ViewHotel/ViewHotelPage';
import { WhiteLabelPartnerPage } from '../../../pages/BackOfficePages/WhiteLabelPartner/WhiteLabelPartnerPage';
import { CreateHotelMasterPage, HotelSearchSection } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';
import { CREDENTIALS, PATTERNS } from './test-data';

/**
 * Back Office custom Playwright fixtures — replaces the repeated
 * "instantiate page objects in beforeEach, then log in via test.step" boilerplate that used
 * to live in every spec file. See the "Custom fixtures" section of CLAUDE.md for the intended
 * usage and the reasoning behind which fixtures perform auto-login and which don't.
 *
 * Every spec file should import { test, expect } from here instead of '@playwright/test' -
 * base fixtures (page, context, browser, request, etc.) all still work unchanged, this just
 * adds Back Office-specific ones on top.
 */
type BackOfficeFixtures = {
    // Bare page objects, no login performed - for Login/LoginChoice specs (where the login
    // flow itself is the thing under test) and for Security specs (which need to control
    // exactly when/whether/which-credentials login happens, per test).
    loginPage: LoginPage;
    loginChoicePage: LoginChoicePage;
    dashboardPage: DashboardPage;

    // Logged-in `page`, landed on /backoffice/dashboard. Depend on this directly only when a
    // test needs the dashboard itself; every "navigate to a specific admin page" fixture below
    // builds on top of it.
    adminPage: Page;
    restrictedPage: Page;

    // Logged-in `page`, stopping one step earlier than adminPage - on /backoffice/login-choice
    // itself, before either "Back Office Login" or "Hotel Login" is chosen. LoginChoice's own
    // spec files test this page directly, so they need the login-and-stop-here fixture rather
    // than adminPage (which drives all the way into the dashboard). The bare loginChoicePage/
    // dashboardPage fixtures above both just wrap the same `page`, so a test can freely combine
    // this with them once it has reached login-choice.
    adminAtLoginChoicePage: Page;
    // The Hotel Search sub-page reached via LoginChoice's "Hotel Login" button - lives in the
    // CreateHotel page module (shared with that suite) rather than its own file.
    hotelSearchPage: HotelSearchSection;

    // Each of these logs in as admin, clicks the matching sidebar menu item, and lands on the
    // page - ready to use immediately, no setup code needed in the test body.
    manageHotelsPage: ManageHotelsPage;
    manageMediaPage: ManageMediaPage;
    manageResellerPage: ManageResellerPage;
    userManagementPage: UserManagementPage;
    viewHotelPage: ViewHotelPage;
    whiteLabelPartnerPage: WhiteLabelPartnerPage;
};

async function loginAs(page: Page, email: string, password: string) {
    const loginPage = new LoginPage(page);
    const loginChoicePage = new LoginChoicePage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.goto();
    await loginPage.login(email, password);
    await expect(page).toHaveURL(PATTERNS.loginChoice);
    await loginChoicePage.clickBackOfficeLogin();
    await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
}

export const test = base.extend<BackOfficeFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    loginChoicePage: async ({ page }, use) => {
        await use(new LoginChoicePage(page));
    },
    dashboardPage: async ({ page }, use) => {
        await use(new DashboardPage(page));
    },

    adminPage: async ({ page }, use) => {
        await loginAs(page, CREDENTIALS.admin.email, CREDENTIALS.admin.password);
        await use(page);
    },
    restrictedPage: async ({ page }, use) => {
        await loginAs(page, CREDENTIALS.restricted.email, CREDENTIALS.restricted.password);
        await use(page);
    },

    adminAtLoginChoicePage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(CREDENTIALS.admin.email, CREDENTIALS.admin.password);
        await expect(page).toHaveURL(PATTERNS.loginChoice);
        await use(page);
    },
    hotelSearchPage: async ({ adminAtLoginChoicePage }, use) => {
        await use(new CreateHotelMasterPage(adminAtLoginChoicePage).hotelSearch);
    },

    manageHotelsPage: async ({ adminPage }, use) => {
        const dashboardPage = new DashboardPage(adminPage);
        await dashboardPage.getManageHotelsMenu().click();
        await expect(adminPage).toHaveURL(PATTERNS.manageHotels);
        await use(new ManageHotelsPage(adminPage));
    },
    manageMediaPage: async ({ adminPage }, use) => {
        const dashboardPage = new DashboardPage(adminPage);
        await dashboardPage.getManageMediaMenu().click();
        await expect(adminPage).toHaveURL(PATTERNS.manageMedia);
        const manageMediaPage = new ManageMediaPage(adminPage);
        await manageMediaPage.waitForPageContent(25000);
        await use(manageMediaPage);
    },
    manageResellerPage: async ({ adminPage }, use) => {
        const dashboardPage = new DashboardPage(adminPage);
        await dashboardPage.getManageResellerMenu().click();
        await expect(adminPage).toHaveURL(PATTERNS.manageResellers);
        const manageResellerPage = new ManageResellerPage(adminPage);
        await manageResellerPage.waitForListContent(25000);
        await use(manageResellerPage);
    },
    userManagementPage: async ({ adminPage }, use) => {
        const dashboardPage = new DashboardPage(adminPage);
        await dashboardPage.getUserManagementMenu().click();
        await expect(adminPage).toHaveURL(PATTERNS.users);
        const userManagementPage = new UserManagementPage(adminPage);
        await userManagementPage.waitForListContent(25000);
        await use(userManagementPage);
    },
    viewHotelPage: async ({ adminPage }, use) => {
        const dashboardPage = new DashboardPage(adminPage);
        await dashboardPage.getViewHotelMenu().click();
        await expect(adminPage).toHaveURL(PATTERNS.viewHotel);
        const viewHotelPage = new ViewHotelPage(adminPage);
        await viewHotelPage.waitForListContent(25000);
        await use(viewHotelPage);
    },
    whiteLabelPartnerPage: async ({ adminPage }, use) => {
        const dashboardPage = new DashboardPage(adminPage);
        await dashboardPage.getWhiteLabelPartnerMenu().click();
        // Confirmed live: the app's own route is inconsistent between builds - seen as
        // /backoffice/white-label, /backoffice/white-labels, and /backoffice/white-label-partner.
        // Stay loose here rather than asserting test-data.ts's PATTERNS.whiteLabelPartner exactly.
        await expect(adminPage).toHaveURL(/\/backoffice\/white-labels?(-partner)?/);
        const whiteLabelPartnerPage = new WhiteLabelPartnerPage(adminPage);
        await whiteLabelPartnerPage.waitForListContent(25000);
        await use(whiteLabelPartnerPage);
    },
});

export { expect };
