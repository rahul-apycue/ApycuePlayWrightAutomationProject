import { test as base, expect, Page, Locator } from '@playwright/test';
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

/**
 * Builds a fixture that clicks a dashboard sidebar menu item, asserts the resulting URL, and
 * hands back a ready-to-use page object — the six fixtures below (manageHotelsPage,
 * manageMediaPage, manageResellerPage, userManagementPage, viewHotelPage,
 * whiteLabelPartnerPage) all previously repeated this exact click-assert-instantiate-wait shape
 * with only the menu, URL, page-object class, and settle step actually differing.
 *
 * `waitForContent` is optional and per-fixture on purpose: manageHotelsPage never called a
 * settle wait before `use()` even before this refactor — an existing, real difference between
 * the six, not something to silently "fix" by adding a wait it never had.
 */
function adminSectionFixture<T>(
    menu: (dashboardPage: DashboardPage) => Locator,
    urlPattern: RegExp,
    make: (page: Page) => T,
    waitForContent?: (pageObject: T) => Promise<void>,
) {
    return async ({ adminPage }: { adminPage: Page }, use: (pageObject: T) => Promise<void>) => {
        const dashboardPage = new DashboardPage(adminPage);
        await menu(dashboardPage).click();
        await expect(adminPage).toHaveURL(urlPattern);
        const pageObject = make(adminPage);
        if (waitForContent) {
            await waitForContent(pageObject);
        }
        await use(pageObject);
    };
}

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

    // A real, independent UI login for every test that needs one — deliberately NOT a cached/
    // shared storage state reused across contexts. Confirmed live 2026-08-17 (see
    // tests/BackOfficeTestScript/_explore/SessionDeath.Spec.ts, run both serially and under real
    // parallel load, plus a follow-up check of reusing one worker's captured token across several
    // of its own tests): this app's backend rejects a token that's already been presented by
    // another browser context under conditions that didn't reduce to a simple, reliable rule
    // (not pure single-use, not a fixed cooldown window) — so ANY design that captures a session
    // once and replays it into a separate context is unsafe here, no matter how it's scoped.
    // A context that performs its own real login and keeps using that SAME context afterward was
    // the only pattern that never failed across dozens of navigations in that investigation,
    // which is exactly what this does. This trades the previous cached-login speed optimization
    // for correctness.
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

    // manageHotelsPage never waited on list content before use(), even before this refactor —
    // preserved as-is via the omitted waitForContent argument, not silently added.
    manageHotelsPage: adminSectionFixture(
        d => d.getManageHotelsMenu(), PATTERNS.manageHotels, p => new ManageHotelsPage(p),
    ),
    manageMediaPage: adminSectionFixture(
        d => d.getManageMediaMenu(), PATTERNS.manageMedia, p => new ManageMediaPage(p),
        po => po.waitForPageContent(25000),
    ),
    manageResellerPage: adminSectionFixture(
        d => d.getManageResellerMenu(), PATTERNS.manageResellers, p => new ManageResellerPage(p),
        po => po.waitForListContent(25000),
    ),
    userManagementPage: adminSectionFixture(
        d => d.getUserManagementMenu(), PATTERNS.users, p => new UserManagementPage(p),
        po => po.waitForListContent(25000),
    ),
    viewHotelPage: adminSectionFixture(
        d => d.getViewHotelMenu(), PATTERNS.viewHotel, p => new ViewHotelPage(p),
        po => po.waitForListContent(25000),
    ),
    // Confirmed live: the app's own route is inconsistent between builds - seen as
    // /backoffice/white-label, /backoffice/white-labels, and /backoffice/white-label-partner.
    // Stay loose here rather than asserting test-data.ts's PATTERNS.whiteLabelPartner exactly.
    whiteLabelPartnerPage: adminSectionFixture(
        d => d.getWhiteLabelPartnerMenu(), /\/backoffice\/white-labels?(-partner)?/, p => new WhiteLabelPartnerPage(p),
        po => po.waitForListContent(25000),
    ),
});

export { expect };
