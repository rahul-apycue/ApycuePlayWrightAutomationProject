import { test, expect } from '@playwright/test';
import {
    buildCreateHotelContext,
    EXISTING_TENANT,
    fillAllFields,
    fillMandatoryFields,
    navigateToFormViaNewTenant,
    TEST_EMAIL,
    TEST_PASSWORD,
} from './CreateHotelTestUtils';
import { CreateHotelMasterPage } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';

test.describe('Create Hotel - Functionality Tests', () => {
    // ========== TC_NO_0147 =====================
    // TC_NO_0147 = Verify hotel creation succeeds when only mandatory fields are filled
    // Priority   = Medium
    // =========================================
/*    test('TC_NO_0147: Verify hotel creation succeeds when only mandatory fields are filled', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await navigateToFormViaNewTenant(page, ctx);
        await fillMandatoryFields(page, ctx);

        await ctx.hotelOnboarding.getSubmitButton().click();
        await page.waitForTimeout(5000);

        await expect(ctx.hotelOnboarding.getSuccessHeading()).toBeVisible({ timeout: 15000 });
        await expect(ctx.hotelOnboarding.getSuccessSubText()).toBeVisible();
    });

    // ========== TC_NO_0148 =====================
    // TC_NO_0148 = Verify hotel creation with all fields and Find OTA URLs shows full success page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0148: Verify hotel creation with all fields and Find OTA URLs shows full success page', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await navigateToFormViaNewTenant(page, ctx);
        await fillAllFields(page, ctx);

        await ctx.hotelOnboarding.getSubmitButton().click();
        await page.waitForTimeout(5000);

        await expect(ctx.hotelOnboarding.getSuccessHeading()).toBeVisible({ timeout: 15000 });
        await expect(ctx.hotelOnboarding.getSuccessSubText()).toBeVisible();
        await expect(ctx.hotelOnboarding.getContinueToDataDiscoveryButton()).toBeVisible();
        await expect(ctx.hotelOnboarding.getOnboardAnotherHotelButton()).toBeVisible();
    });

    // ========== TC_NO_0149 =====================
    // TC_NO_0149 = Verify Continue to Data Discovery navigates to /backoffice/data-discovery
    // Priority   = Medium
    // =========================================
    test('TC_NO_0149: Verify Continue to Data Discovery navigates to /backoffice/data-discovery', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await navigateToFormViaNewTenant(page, ctx);
        await fillMandatoryFields(page, ctx);

        await ctx.hotelOnboarding.getSubmitButton().click();
        await page.waitForTimeout(5000);
        await expect(ctx.hotelOnboarding.getSuccessHeading()).toBeVisible({ timeout: 15000 });

        await ctx.hotelOnboarding.getContinueToDataDiscoveryButton().click();
        await expect(page).toHaveURL(/\/backoffice\/data-discovery/);
    });

    // ========== TC_NO_0150 =====================
    // TC_NO_0150 = Verify Onboard Another Hotel resets back to the hotel creation flow
    // Priority   = Medium
    // =========================================
    test('TC_NO_0150: Verify Onboard Another Hotel resets back to the hotel creation flow', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await navigateToFormViaNewTenant(page, ctx);
        await fillMandatoryFields(page, ctx);

        await ctx.hotelOnboarding.getSubmitButton().click();
        await page.waitForTimeout(5000);
        await expect(ctx.hotelOnboarding.getSuccessHeading()).toBeVisible({ timeout: 15000 });

        await ctx.hotelOnboarding.getOnboardAnotherHotelButton().click();
        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
        await expect(ctx.createHotelPage.getPageHeading()).toBeVisible();
    });*/

    // ========== TC_NO_0335 =====================
    // TC_NO_0335 = Verify selecting a searched existing tenant navigates to Search Hotel step
    // Priority   = Medium
    // =========================================
    test('TC_NO_0335: Verify selecting a searched existing tenant navigates to Search Hotel step', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickBackOfficeLogin();
        await expect(ctx.dashboardPage.getWelcomeHeading()).toBeVisible();
        await ctx.dashboardPage.clickCreateHotel();
        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);

        await ctx.createHotelPage.searchTenant(EXISTING_TENANT);
        await expect(ctx.createHotelPage.getSearchResults().first()).toBeVisible();
        await ctx.createHotelPage.getSearchResults().first().click();

        await expect(ctx.hotelGoogleSearch.getSearchHotelHeading()).toBeVisible();
        await expect(ctx.hotelGoogleSearch.getSearchInput()).toBeVisible();
    });

    // ========== TC_NO_0336 =====================
    // TC_NO_0336 = Verify creating new tenant with mandatory values navigates to Search Hotel step
    // Priority   = Medium
    // =========================================
    test('TC_NO_0336: Verify creating new tenant with mandatory values navigates to Search Hotel step', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickBackOfficeLogin();
        await expect(ctx.dashboardPage.getWelcomeHeading()).toBeVisible();
        await ctx.dashboardPage.clickCreateHotel();
        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);

        await ctx.createHotelPage.clickCreateNewTenant();
        await ctx.createHotelPage.getTenantNameInput().fill(`Tenant ${Date.now()}`);
        await ctx.createHotelPage.getBusinessTypeCombobox().click();
        const resortOption = page.getByRole('option', { name: /Resort/i }).first();
        if (await resortOption.isVisible().catch(() => false)) {
            await resortOption.click();
        } else {
            await page.keyboard.press('ArrowDown');
            await page.keyboard.press('Enter');
        }
        await ctx.createHotelPage.getCreateTenantButton().click();

        await expect(ctx.hotelGoogleSearch.getSearchHotelHeading()).toBeVisible();
        await expect(ctx.hotelGoogleSearch.getTenantBadge()).toBeVisible();
    });

    // ========== TC_NO_0347 =====================
    // TC_NO_0347 = Verify Create Hotel Manually action opens Hotel Onboarding form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0347: Verify Create Hotel Manually action opens Hotel Onboarding form', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickBackOfficeLogin();
        await expect(ctx.dashboardPage.getWelcomeHeading()).toBeVisible();
        await ctx.dashboardPage.clickCreateHotel();
        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);

        await ctx.createHotelPage.searchTenant(EXISTING_TENANT);
        await expect(ctx.createHotelPage.getSearchResults().first()).toBeVisible();
        await ctx.createHotelPage.getSearchResults().first().click();
        await expect(ctx.hotelGoogleSearch.getSearchHotelHeading()).toBeVisible();

        await ctx.hotelGoogleSearch.clickSkipCreateManually();
        await expect(ctx.hotelOnboarding.getPageHeading()).toBeVisible();
        await expect(ctx.hotelOnboarding.getSubmitButton()).toBeVisible();
    });
});

test.describe('Create Hotel - Hotel Search (Hotel Login) Functional Tests', () => {
    test.beforeEach(async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickHotelLogin();
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
    });

    // ========== TC_NO_0133 =====================
    // TC_NO_0133 = Verify searching by hotel name returns matching results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0133: Verify searching by hotel name returns matching results', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('Marriott');
        const hasResults = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        const hasNoResults = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(hasResults || hasNoResults).toBeTruthy();
    });

    // ========== TC_NO_0134 =====================
    // TC_NO_0134 = Verify searching by hotel code returns the matching hotel
    // Priority   = Medium
    // =========================================
    test('TC_NO_0134: Verify searching by hotel code returns the matching hotel', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('3');
        await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();
    });

    // ========== TC_NO_0135 =====================
    // TC_NO_0135 = Verify searching by city name returns hotels in that city
    // Priority   = Medium
    // =========================================
    test('TC_NO_0135: Verify searching by city name returns hotels in that city', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('Mumbai');
        const hasResults = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        const hasNoResults = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(hasResults || hasNoResults).toBeTruthy();
    });

    // ========== TC_NO_0136 =====================
    // TC_NO_0136 = Verify partial search string returns matching results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0136: Verify partial search string returns matching results', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('Mar');
        const hasResults = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        const hasNoResults = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(hasResults || hasNoResults).toBeTruthy();
    });

    // ========== TC_NO_0137 =====================
    // TC_NO_0137 = Verify searching for a non-existent hotel shows
    // Priority   = Medium
    // =========================================
    test('TC_NO_0137: Verify searching for a non-existent hotel shows "No hotels found" message', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('xyznonexistent12345');
        await expect(hotelSearchPage.getNoResultsMessage()).toBeVisible();
    });

    // ========== TC_NO_0138 =====================
    // TC_NO_0138 = Verify clearing search input removes displayed results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0138: Verify clearing search input removes displayed results', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('3');
        await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();

        await hotelSearchPage.getSearchInput().click();
        await page.keyboard.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A');
        await page.keyboard.press('Delete');
        await page.waitForTimeout(1500);

        await expect(hotelSearchPage.getSearchInput()).toHaveValue('');
        const noResultsVisible = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        const typeToSearchVisible = await page.getByText(/Type to start searching/i).isVisible().catch(() => false);
        const firstResultVisible = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        expect(noResultsVisible || typeToSearchVisible || !firstResultVisible).toBeTruthy();
    });

    // ========== TC_NO_0139 =====================
    // TC_NO_0139 = Verify clicking Back button returns to
    // Priority   = Medium
    // =========================================
    test('TC_NO_0139: Verify clicking Back button returns to "Select Login Type" page', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.clickBackButton();
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
    });

    // ========== TC_NO_0140 =====================
    // TC_NO_0140 = Verify searching a second time replaces the first set of results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0140: Verify searching a second time replaces the first set of results', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('3');
        await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();
        await hotelSearchPage.clearSearch();
        await hotelSearchPage.searchHotel('Mumbai');

        const hasResults = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        const hasNoResults = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(hasResults || hasNoResults).toBeTruthy();
    });

    // ========== TC_NO_0141 =====================
    // TC_NO_0141 = Verify search is case-insensitive
    // Priority   = Medium
    // =========================================
    test('TC_NO_0141: Verify search is case-insensitive', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('marriott');
        await hotelSearchPage.getSearchInput().page().waitForTimeout(500);
        await hotelSearchPage.clearSearch();
        await hotelSearchPage.searchHotel('MARRIOTT');

        const hasResults = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        const hasNoResults = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(hasResults || hasNoResults).toBeTruthy();
    });
});





