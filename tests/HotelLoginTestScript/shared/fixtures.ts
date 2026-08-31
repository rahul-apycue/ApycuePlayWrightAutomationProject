import { test as base, expect, Page } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { HotelForgotPasswordPage } from '../../../pages/HotelPages/ForgotPassword/HotelForgotPasswordPage';
import { HotelChangePasswordPage } from '../../../pages/HotelPages/ChangePassword/HotelChangePasswordPage';
import { WebsiteStudioPage } from '../../../pages/HotelPages/WebsiteStudio/WebsiteStudioPage';
import { WebsiteBuilderPage } from '../../../pages/HotelPages/WebsiteBuilder/WebsiteBuilderPage';
import { BlogPage } from '../../../pages/HotelPages/Blog/BlogPage';
import { CREDENTIALS } from './test-data';

/**
 * Hotel Login custom Playwright fixtures — replaces the repeated
 * "instantiate page objects in beforeEach, then log in via test.step" boilerplate that used
 * to live in every spec file. See the "Custom fixtures" section of CLAUDE.md for the intended
 * usage and the reasoning behind which fixtures perform auto-login and which don't.
 *
 * Every spec file should import { test, expect } from here instead of '@playwright/test' -
 * base fixtures (page, context, browser, request, etc.) all still work unchanged, this just
 * adds Hotel Login-specific ones on top.
 */
type HotelFixtures = {
    // Bare page objects, no login performed - Login/ForgotPassword specs are pre-auth by
    // nature, and Security specs need to control exactly when/whether/which-credentials login
    // happens per test.
    loginPage: HotelLoginPage;
    forgotPasswordPage: HotelForgotPasswordPage;

    // Logged-in `page`, landed on /dashboard as the shared active admin account. Depend on
    // this directly for tests that just need an authenticated session with no specific
    // feature page; everything below builds on top of it.
    hotelAdminPage: Page;

    // Dashboard page object bound to an already-authenticated session - covers Navigation
    // specs that drive the sidebar Website menu, and any test asserting dashboard chrome.
    dashboardPage: HotelDashboardPage;

    // Authenticated Change Password page, reached the same way a real user does - via the
    // dashboard account menu (there is no direct public route the way Forgot Password has).
    changePasswordPage: HotelChangePasswordPage;

    // Each of these logs in as admin and navigates straight to its own feature route -
    // ready to use immediately, no setup code needed in the test body.
    websiteStudioPage: WebsiteStudioPage;
    websiteBuilderPage: WebsiteBuilderPage;
    blogPage: BlogPage;

    // Blog sub-tab fixtures - each opens its tab on top of the already-loaded Blog page, so
    // a test can depend on exactly the tab it needs without repeating openXTab() itself.
    blogPostsPage: BlogPage;
    blogCategoryPage: BlogPage;
    blogAuthorsPage: BlogPage;
    blogAutomationPage: BlogPage;
};

export const test = base.extend<HotelFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new HotelLoginPage(page));
    },
    forgotPasswordPage: async ({ page }, use) => {
        await use(new HotelForgotPasswordPage(page));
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
    hotelAdminPage: async ({ page }, use) => {
        const loginPage = new HotelLoginPage(page);
        await loginPage.goto();
        await loginPage.login(CREDENTIALS.admin.username, CREDENTIALS.admin.password, CREDENTIALS.admin.propertyCode);
        await expect(page).toHaveURL(/\/dashboard/);
        await use(page);
    },

    dashboardPage: async ({ hotelAdminPage }, use) => {
        await use(new HotelDashboardPage(hotelAdminPage));
    },

    changePasswordPage: async ({ hotelAdminPage, dashboardPage }, use) => {
        const changePasswordPage = new HotelChangePasswordPage(hotelAdminPage);
        await dashboardPage.openChangePassword();
        await use(changePasswordPage);
    },

    websiteStudioPage: async ({ hotelAdminPage }, use) => {
        const websiteStudioPage = new WebsiteStudioPage(hotelAdminPage);
        await websiteStudioPage.goto();
        await use(websiteStudioPage);
    },
    websiteBuilderPage: async ({ hotelAdminPage }, use) => {
        const websiteBuilderPage = new WebsiteBuilderPage(hotelAdminPage);
        await websiteBuilderPage.goto();
        await use(websiteBuilderPage);
    },
    blogPage: async ({ hotelAdminPage }, use) => {
        const blogPage = new BlogPage(hotelAdminPage);
        await blogPage.goto();
        await use(blogPage);
    },

    blogPostsPage: async ({ blogPage }, use) => {
        await blogPage.openPostsTab();
        await use(blogPage);
    },
    blogCategoryPage: async ({ blogPage }, use) => {
        await blogPage.openCategoryTab();
        await use(blogPage);
    },
    blogAuthorsPage: async ({ blogPage }, use) => {
        await blogPage.openAuthorsTab();
        await use(blogPage);
    },
    blogAutomationPage: async ({ blogPage }, use) => {
        await blogPage.openAutomationTab();
        await use(blogPage);
    },
});

export { expect };
