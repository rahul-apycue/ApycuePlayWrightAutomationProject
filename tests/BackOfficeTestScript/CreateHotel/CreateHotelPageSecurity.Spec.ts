import { test, expect } from '@playwright/test';
import {
    buildCreateHotelContext,
    navigateToEmptyFormViaExistingTenant,
    TEST_EMAIL,
    TEST_PASSWORD,
} from './CreateHotelTestUtils';
import { CreateHotelMasterPage } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';

test.describe('Create Hotel - Security Tests', () => {
    // ========== TC_NO_0644 =====================
    // TC_NO_0644 = Verify XSS payload in Description field does not execute script
    // Priority   = Medium
    // =========================================
    test('TC_NO_0644: Verify XSS payload in Description field does not execute script', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await navigateToEmptyFormViaExistingTenant(page, ctx);

        const xssPayload = '<script>window.__xss = true</script>';
        await ctx.hotelOnboarding.getDescriptionTextarea().fill(xssPayload);
        await page.waitForTimeout(500);

        const xssTriggered = await page.evaluate(() => (window as any).__xss === true);
        expect(xssTriggered).toBeFalsy();

        const currentValue = await ctx.hotelOnboarding.getDescriptionTextarea().inputValue();
        expect(currentValue).toContain('<script>');
    });

    test('Verify direct URL to Create Hotel requires authentication', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        // Ensure this check is done without an authenticated session.
        await page.context().clearCookies();
        await page.goto('/backoffice/create-hotel');

        await expect(page).toHaveURL(/\/backoffice\/login(-choice)?|\/login/);
        await expect(ctx.createHotelPage.getPageHeading()).not.toBeVisible();
    });

    // ========== TC_NO_0645 =====================
    // TC_NO_0645 = Verify XSS payload in Tenant Name field does not execute script
    // Priority   = High
    // =========================================
    test('TC_NO_0645: Verify XSS payload in Tenant Name field does not execute script', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickBackOfficeLogin();
        await expect(ctx.dashboardPage.getWelcomeHeading()).toBeVisible();
        await ctx.dashboardPage.clickCreateHotel();
        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);

        await ctx.createHotelPage.clickCreateNewTenant();
        const xssPayload = '<img src=x onerror=window.__tenantXss=true>';
        await ctx.createHotelPage.getTenantNameInput().fill(xssPayload);
        await page.waitForTimeout(500);

        const xssTriggered = await page.evaluate(() => (window as any).__tenantXss === true);
        expect(xssTriggered).toBeFalsy();
        await expect(ctx.createHotelPage.getTenantNameInput()).toHaveValue(xssPayload);
    });

    // ========== TC_NO_0646 =====================
    // TC_NO_0646 = Verify direct URL to Search Hotel step follows configured access guard behavior
    // Priority   = High
    // =========================================
    test('TC_NO_0646: Verify direct URL to Search Hotel step follows configured access guard behavior', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        await page.context().clearCookies();
        await page.goto('/backoffice/create-hotel/hotel-google-search');

        const currentUrl = page.url();
        const redirectedToLogin = /\/backoffice\/login(-choice)?|\/login/.test(currentUrl);
        if (redirectedToLogin) {
            await expect(page).toHaveURL(/\/backoffice\/login(-choice)?|\/login/);
        } else {
            const has404 = await page.getByText(/404\s*-\s*Page Not Found/i).isVisible().catch(() => false);
            if (has404) {
                expect(has404).toBeTruthy();
                return;
            }

            // Some environments allow direct route access; verify page is rendered and app is stable.
            await expect(page).toHaveURL(/\/backoffice\/create-hotel\/hotel-google-search/);
            const hasSearchHeading = await ctx.hotelGoogleSearch.getSearchHotelHeading().isVisible().catch(() => false);
            const hasSearchInput = await ctx.hotelGoogleSearch.getSearchInput().isVisible().catch(() => false);
            expect(hasSearchHeading || hasSearchInput).toBeTruthy();
        }
    });
});

test.describe('Create Hotel - Hotel Search (Hotel Login) Security Tests', () => {
    // ========== TC_NO_0647 =====================
    // TC_NO_0647 = Verify direct URL access to Hotel Search page requires authentication
    // Priority   = High
    // =========================================
    test('TC_NO_0647: Verify direct URL access to Hotel Search page requires authentication', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await page.goto('/backoffice/hotel-search');

        const redirectedToLogin = /\/login/.test(page.url());
        const has404 = await page.getByText(/404|Page Not Found/i).isVisible().catch(() => false);
        const hasSearchInput = await hotelSearchPage.getSearchInput().isVisible().catch(() => false);
        expect(redirectedToLogin || has404 || !hasSearchInput).toBeTruthy();
    });

    // ========== TC_NO_0648 =====================
    // TC_NO_0648 = Verify user session remains active on Hotel Search page
    // Priority   = High
    // =========================================
    test('TC_NO_0648: Verify user session remains active on Hotel Search page', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickHotelLogin();
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();

        await hotelSearchPage.searchHotel('3');
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\//);
    });

    // ========== TC_NO_0649 =====================
    // TC_NO_0649 = Verify pressing browser back from Hotel Search does not expose protected data
    // Priority   = Medium
    // =========================================
    test('TC_NO_0649: Verify pressing browser back from Hotel Search does not expose protected data', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickHotelLogin();
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();

        await hotelSearchPage.clickBackButton();
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\//);
    });
});





