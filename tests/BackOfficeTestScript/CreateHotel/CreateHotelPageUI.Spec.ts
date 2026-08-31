import { test, expect } from '@playwright/test';
import {
    buildCreateHotelContext,
    EXISTING_TENANT,
    navigateToEmptyFormViaExistingTenant,
    TEST_EMAIL,
    TEST_PASSWORD,
} from './CreateHotelTestUtils';
import { CreateHotelMasterPage } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';

test.describe('Create Hotel - UI Tests', () => {
    test.beforeEach(async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        await navigateToEmptyFormViaExistingTenant(page, ctx);
    });

    // ========== TC_NO_0650 =====================
    // TC_NO_0650 = Verify Country field/dropdown is visible and interactive
    // Priority   = Medium
    // =========================================
    test('TC_NO_0650: Verify Country field/dropdown is visible and interactive', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await expect(ctx.hotelOnboarding.getCountryInput()).toBeVisible();
        await ctx.hotelOnboarding.getCountryInput().click();

        const optionVisible = await page.getByRole('option').first().isVisible().catch(() => false);
        expect(optionVisible).toBeTruthy();
    });

    // ========== TC_NO_0651 =====================
    // TC_NO_0651 = Verify Timezone dropdown is visible on the Hotel Onboarding Form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0651: Verify Timezone dropdown is visible on the Hotel Onboarding Form', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await expect(ctx.hotelOnboarding.getTimezoneSelect()).toBeVisible();
    });

    test('Verify Hotel Onboarding sections and primary actions are visible', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await expect(ctx.hotelOnboarding.getPageHeading()).toBeVisible();
        await expect(ctx.hotelOnboarding.getBasicInfoHeading()).toBeVisible();
        await expect(ctx.hotelOnboarding.getAddressHeading()).toBeVisible();
        await expect(ctx.hotelOnboarding.getContactHeading()).toBeVisible();
        await expect(ctx.hotelOnboarding.getSubmitButton()).toBeVisible();
        await expect(ctx.hotelOnboarding.getCancelButton()).toBeVisible();
    });
});

test.describe('Create Hotel - Tenant Search/Create UI Tests', () => {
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

    // ========== TC_NO_0652 =====================
    // TC_NO_0652 = Verify Search Tenant section elements are visible on Create Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0652: Verify Search Tenant section elements are visible on Create Hotel page', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await expect(ctx.createHotelPage.getPageHeading()).toBeVisible();
        await expect(ctx.createHotelPage.getPageSubtext()).toBeVisible();
        await expect(ctx.createHotelPage.getSearchHeading()).toBeVisible();
        await expect(ctx.createHotelPage.getSearchSubtext()).toBeVisible();
        await expect(ctx.createHotelPage.getSearchInput()).toBeVisible();
        await expect(ctx.createHotelPage.getCreateNewTenantButton()).toBeVisible();
        await expect(ctx.createHotelPage.getSupportText()).toBeVisible();
    });

    // ========== TC_NO_0653 =====================
    // TC_NO_0653 = Verify Create New Tenant form fields and actions are visible
    // Priority   = Medium
    // =========================================
    test('TC_NO_0653: Verify Create New Tenant form fields and actions are visible', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.createHotelPage.clickCreateNewTenant();

        await expect(ctx.createHotelPage.getCreateNewTenantHeading()).toBeVisible();
        await expect(ctx.createHotelPage.getCreateNewTenantSubtext()).toBeVisible();
        await expect(ctx.createHotelPage.getTenantNameLabel()).toBeVisible();
        await expect(ctx.createHotelPage.getTenantNameInput()).toBeVisible();
        await expect(ctx.createHotelPage.getBusinessTypeLabel()).toBeVisible();
        await expect(ctx.createHotelPage.getBusinessTypeCombobox()).toBeVisible();
        await expect(ctx.createHotelPage.getCancelButton()).toBeVisible();
        await expect(ctx.createHotelPage.getCreateTenantButton()).toBeVisible();
    });

    // ========== TC_NO_0654 =====================
    // TC_NO_0654 = Verify Search Hotel step UI elements are visible after tenant selection
    // Priority   = Medium
    // =========================================
    test('TC_NO_0654: Verify Search Hotel step UI elements are visible after tenant selection', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.createHotelPage.searchTenant(EXISTING_TENANT);
        await expect(ctx.createHotelPage.getSearchResults().first()).toBeVisible();
        await ctx.createHotelPage.getSearchResults().first().click();

        await expect(ctx.hotelGoogleSearch.getSearchHotelHeading()).toBeVisible();
        await expect(ctx.hotelGoogleSearch.getSearchSubtext()).toBeVisible();
        await expect(ctx.hotelGoogleSearch.getSearchInput()).toBeVisible();
        await expect(ctx.hotelGoogleSearch.getSearchButton()).toBeVisible();
        await expect(ctx.hotelGoogleSearch.getBackToTenantButton()).toBeVisible();
        await expect(ctx.hotelGoogleSearch.getSkipCreateManuallyButton()).toBeVisible();
    });
});

test.describe('Create Hotel - Hotel Search (Hotel Login) UI Tests', () => {
    test.beforeEach(async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickHotelLogin();
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
    });

    // ========== TC_NO_0655 =====================
    // TC_NO_0655 = Verify Hotel Search page is displayed with all required elements
    // Priority   = Medium
    // =========================================
    test('TC_NO_0655: Verify Hotel Search page is displayed with all required elements', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;

        await expect(hotelSearchPage.getPageHeading()).toBeVisible();
        await expect(hotelSearchPage.getPageSubtext()).toBeVisible();
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        await expect(hotelSearchPage.getBackButton()).toBeVisible();
    });

    // ========== TC_NO_0656 =====================
    // TC_NO_0656 = Verify search input has correct placeholder text
    // Priority   = Medium
    // =========================================
    test('TC_NO_0656: Verify search input has correct placeholder text', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await expect(hotelSearchPage.getSearchInput()).toHaveAttribute('placeholder', 'Search by name, code, or city...');
    });

    // ========== TC_NO_0657 =====================
    // TC_NO_0657 = Verify search input is enabled and accepts user input
    // Priority   = Medium
    // =========================================
    test('TC_NO_0657: Verify search input is enabled and accepts user input', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.getSearchInput().click();
        await hotelSearchPage.getSearchInput().fill('a');
        await expect(hotelSearchPage.getSearchInput()).toHaveValue('a');
    });

    // ========== TC_NO_0658 =====================
    // TC_NO_0658 = Verify page subtext reads
    // Priority   = Medium
    // =========================================
    test('TC_NO_0658: Verify page subtext reads "Search and click on a hotel to login instantly"', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await expect(hotelSearchPage.getPageSubtext()).toContainText('Search and click on a hotel to login instantly');
    });
});





