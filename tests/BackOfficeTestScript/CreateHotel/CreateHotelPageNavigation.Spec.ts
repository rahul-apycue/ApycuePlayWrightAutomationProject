import { test, expect } from '@playwright/test';
import {
    buildCreateHotelContext,
    EXISTING_TENANT,
    navigateToEmptyFormViaExistingTenant,
    TEST_EMAIL,
    TEST_PASSWORD,
} from './CreateHotelTestUtils';
import { CreateHotelMasterPage } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';

test.describe('Create Hotel - Navigation Tests', () => {
    test.beforeEach(async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        await navigateToEmptyFormViaExistingTenant(page, ctx);
    });

    // ========== TC_NO_0145 =====================
    // TC_NO_0145 = Verify Cancel button exits the Hotel Onboarding Form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0145: Verify Cancel button exits the Hotel Onboarding Form', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await expect(ctx.hotelOnboarding.getCancelButton()).toBeVisible();
        await ctx.hotelOnboarding.getCancelButton().click();

        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
        await expect(ctx.createHotelPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0146 =====================
    // TC_NO_0146 = Verify Back / Back-to-Search button returns to the previous step
    // Priority   = Medium
    // =========================================
    test('TC_NO_0146: Verify Back / Back-to-Search button returns to the previous step', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const appBackButton = page.getByRole('button', { name: 'arrow_back' }).first();
        await expect(appBackButton).toBeVisible();
        await appBackButton.click();

        const currentUrl = page.url();
        expect(
            /\/backoffice\/create-hotel\/hotel-google-search/.test(currentUrl) ||
            /\/backoffice\/create-hotel/.test(currentUrl) ||
            /\/backoffice\/login-choice/.test(currentUrl)
        ).toBeTruthy();
    });
});

test.describe('Create Hotel - Tenant Search/Create Navigation Tests', () => {
    test.beforeEach(async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickBackOfficeLogin();
        await expect(ctx.dashboardPage.getWelcomeHeading()).toBeVisible();
        await ctx.dashboardPage.clickCreateHotel();
        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
    });

    // ========== TC_NO_0337 =====================
    // TC_NO_0337 = Verify Cancel in Create New Tenant form returns to Search Tenant section
    // Priority   = Medium
    // =========================================
    test('TC_NO_0337: Verify Cancel in Create New Tenant form returns to Search Tenant section', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.createHotelPage.clickCreateNewTenant();
        await expect(ctx.createHotelPage.getCreateNewTenantHeading()).toBeVisible();
        await ctx.createHotelPage.getCancelButton().click();

        await expect(ctx.createHotelPage.getSearchHeading()).toBeVisible();
        await expect(ctx.createHotelPage.getCreateNewTenantButton()).toBeVisible();
    });

    // ========== TC_NO_0338 =====================
    // TC_NO_0338 = Verify Back to Tenant Selection on Search Hotel returns to tenant search page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0338: Verify Back to Tenant Selection on Search Hotel returns to tenant search page', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.createHotelPage.searchTenant(EXISTING_TENANT);
        await expect(ctx.createHotelPage.getSearchResults().first()).toBeVisible();
        await ctx.createHotelPage.getSearchResults().first().click();
        await expect(ctx.hotelGoogleSearch.getSearchHotelHeading()).toBeVisible();

        await ctx.hotelGoogleSearch.clickBackToTenant();
        await expect(ctx.createHotelPage.getSearchHeading()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
    });
});

test.describe('Create Hotel - Hotel Search (Hotel Login) Navigation Tests', () => {
    test.beforeEach(async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickHotelLogin();
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
    });

    // ========== TC_NO_0341 =====================
    // TC_NO_0341 = Verify Back button navigates to Select Login Type page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0341: Verify Back button navigates to Select Login Type page', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.clickBackButton();
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await expect(ctx.loginChoicePage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0342 =====================
    // TC_NO_0342 = Verify browser back from Hotel Search returns to Select Login Type page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0342: Verify browser back from Hotel Search returns to Select Login Type page', async ({ page }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
    });

    // ========== TC_NO_0343 =====================
    // TC_NO_0343 = Verify browser forward from login-choice returns to Hotel Search when session is active
    // Priority   = Medium
    // =========================================
    test('TC_NO_0343: Verify browser forward from login-choice returns to Hotel Search when session is active', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/(hotel-search|select-hotel)/);
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
    });

    // ========== TC_NO_0344 =====================
    // TC_NO_0344 = Verify refreshing Hotel Search page keeps authenticated user on search flow
    // Priority   = Medium
    // =========================================
    test('TC_NO_0344: Verify refreshing Hotel Search page keeps authenticated user on search flow', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/(hotel-search|select-hotel)/);
        await expect(hotelSearchPage.getPageHeading()).toBeVisible();
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
    });
});





