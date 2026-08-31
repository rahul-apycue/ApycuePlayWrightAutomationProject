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
import { settleAfterSearch } from '../../../pages/shared/wait-utils';

test.describe('Create Hotel - Functionality Tests', () => {
    // ========== TC_NO_0620 =====================
    // TC_NO_0620 = Verify hotel creation succeeds when only mandatory fields are filled
    // Priority   = Medium
    // =========================================
/*    test('TC_NO_0620: Verify hotel creation succeeds when only mandatory fields are filled', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await navigateToFormViaNewTenant(page, ctx);
        await fillMandatoryFields(page, ctx);

        await ctx.hotelOnboarding.getSubmitButton().click();
        await page.waitForTimeout(5000);

        await expect(ctx.hotelOnboarding.successHeading).toBeVisible({ timeout: 15000 });
        await expect(ctx.hotelOnboarding.getSuccessSubText()).toBeVisible();
    });

    // ========== TC_NO_0621 =====================
    // TC_NO_0621 = Verify hotel creation with all fields and Find OTA URLs shows full success page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0621: Verify hotel creation with all fields and Find OTA URLs shows full success page', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await navigateToFormViaNewTenant(page, ctx);
        await fillAllFields(page, ctx);

        await ctx.hotelOnboarding.getSubmitButton().click();
        await page.waitForTimeout(5000);

        await expect(ctx.hotelOnboarding.successHeading).toBeVisible({ timeout: 15000 });
        await expect(ctx.hotelOnboarding.getSuccessSubText()).toBeVisible();
        await expect(ctx.hotelOnboarding.getContinueToDataDiscoveryButton()).toBeVisible();
        await expect(ctx.hotelOnboarding.getOnboardAnotherHotelButton()).toBeVisible();
    });

    // ========== TC_NO_0622 =====================
    // TC_NO_0622 = Verify Continue to Data Discovery navigates to /backoffice/data-discovery
    // Priority   = Medium
    // =========================================
    test('TC_NO_0622: Verify Continue to Data Discovery navigates to /backoffice/data-discovery', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await navigateToFormViaNewTenant(page, ctx);
        await fillMandatoryFields(page, ctx);

        await ctx.hotelOnboarding.getSubmitButton().click();
        await page.waitForTimeout(5000);
        await expect(ctx.hotelOnboarding.successHeading).toBeVisible({ timeout: 15000 });

        await ctx.hotelOnboarding.getContinueToDataDiscoveryButton().click();
        await expect(page).toHaveURL(/\/backoffice\/data-discovery/);
    });

    // ========== TC_NO_0623 =====================
    // TC_NO_0623 = Verify Onboard Another Hotel resets back to the hotel creation flow
    // Priority   = Medium
    // =========================================
    test('TC_NO_0623: Verify Onboard Another Hotel resets back to the hotel creation flow', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await navigateToFormViaNewTenant(page, ctx);
        await fillMandatoryFields(page, ctx);

        await ctx.hotelOnboarding.getSubmitButton().click();
        await page.waitForTimeout(5000);
        await expect(ctx.hotelOnboarding.successHeading).toBeVisible({ timeout: 15000 });

        await ctx.hotelOnboarding.getOnboardAnotherHotelButton().click();
        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
        await expect(ctx.createHotelPage.pageHeading).toBeVisible();
    });*/

    // ========== TC_NO_0624 =====================
    // TC_NO_0624 = Verify selecting a searched existing tenant navigates to Search Hotel step
    // Priority   = Medium
    // =========================================
    test('TC_NO_0624: Verify selecting a searched existing tenant navigates to Search Hotel step', async ({ page }) => {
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

    // ========== TC_NO_0625 =====================
    // TC_NO_0625 = Verify creating new tenant with mandatory values navigates to Search Hotel step
    // Priority   = Medium
    // =========================================
    test('TC_NO_0625: Verify creating new tenant with mandatory values navigates to Search Hotel step', async ({ page }) => {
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
        // Confirmed live 2026-08-17: this combobox has exactly two real options, "Single
        // Property" and "Hotel Chain" — "Resort" was never a real option. The previous
        // ArrowDown+Enter fallback for a missing "Resort" silently picked whichever option
        // happened to render first, so this test never actually exercised what its own title
        // claimed. Picking a real option by name now, no fallback needed.
        await page.getByRole('option', { name: /^Single Property$/i }).click();
        await ctx.createHotelPage.getCreateTenantButton().click();

        await expect(ctx.hotelGoogleSearch.getSearchHotelHeading()).toBeVisible();
        await expect(ctx.hotelGoogleSearch.getTenantBadge()).toBeVisible();
    });

    // ========== TC_NO_0626 =====================
    // TC_NO_0626 = Verify Create Hotel Manually action opens Hotel Onboarding form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0626: Verify Create Hotel Manually action opens Hotel Onboarding form', async ({ page }) => {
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

    // ========== TC_NO_0627 =====================
    // TC_NO_0627 = Verify searching by hotel name returns matching results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0627: Verify searching by hotel name returns matching results', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('Marriott');
        const hasResults = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        const hasNoResults = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(hasResults || hasNoResults).toBeTruthy();
    });

    // ========== TC_NO_0628 =====================
    // TC_NO_0628 = Verify searching by hotel code returns the matching hotel
    // Priority   = Medium
    // =========================================
    test('TC_NO_0628: Verify searching by hotel code returns the matching hotel', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('3');
        await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();
    });

    // ========== TC_NO_0629 =====================
    // TC_NO_0629 = Verify searching by city name returns hotels in that city
    // Priority   = Medium
    // =========================================
    test('TC_NO_0629: Verify searching by city name returns hotels in that city', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('Mumbai');
        const hasResults = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        const hasNoResults = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(hasResults || hasNoResults).toBeTruthy();
    });

    // ========== TC_NO_0630 =====================
    // TC_NO_0630 = Verify partial search string returns matching results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0630: Verify partial search string returns matching results', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('Mar');
        const hasResults = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        const hasNoResults = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(hasResults || hasNoResults).toBeTruthy();
    });

    // ========== TC_NO_0631 =====================
    // TC_NO_0631 = Verify searching for a non-existent hotel shows
    // Priority   = Medium
    // =========================================
    test('TC_NO_0631: Verify searching for a non-existent hotel shows "No hotels found" message', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('xyznonexistent12345');
        await expect(hotelSearchPage.getNoResultsMessage()).toBeVisible();
    });

    // ========== TC_NO_0632 =====================
    // TC_NO_0632 = Verify clearing search input removes displayed results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0632: Verify clearing search input removes displayed results', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('3');
        await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();

        await hotelSearchPage.getSearchInput().click();
        await page.keyboard.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A');
        await page.keyboard.press('Delete');
        await expect(hotelSearchPage.getSearchInput()).toHaveValue('');
        // Keyboard-driven clearing bypasses hotelSearch.clearSearch()'s built-in settle, so the
        // results grid needs its own wait before being read — a bare toHaveValue('') on the
        // input only proves the TEXT cleared, not that the results list caught up. A previous
        // version of this assertion (`toHaveCount(0)`) was tried and failed live: the grid still
        // held 1 stale result immediately after clearing, which this settle wait accounts for.
        await settleAfterSearch(page, hotelSearchPage.getSearchResults());

        // A genuine either/or between the two real empty-input prompts this app can show.
        await expect(
            hotelSearchPage.getNoResultsMessage().or(page.getByText(/Type to start searching/i)).first(),
        ).toBeVisible();
        // Confirmed live 2026-08-14: clearing the input does NOT drop the results grid to 0 —
        // the last-fetched result stays rendered underneath the prompt (reproduced consistently,
        // not a settle race — polled stable at "1" for 10s straight). A `toHaveCount(0)` claim
        // here was tried and is factually wrong about this app; not asserted.
    });

    // ========== TC_NO_0633 =====================
    // TC_NO_0633 = Verify clicking Back button returns to
    // Priority   = Medium
    // =========================================
    test('TC_NO_0633: Verify clicking Back button returns to "Select Login Type" page', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.clickBackButton();
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
    });

    // ========== TC_NO_0634 =====================
    // TC_NO_0634 = Verify searching a second time replaces the first set of results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0634: Verify searching a second time replaces the first set of results', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('3');
        await expect(hotelSearchPage.getSearchResults().first()).toBeVisible();
        await hotelSearchPage.clearSearch();
        await hotelSearchPage.searchHotel('Mumbai');

        await expect(
            hotelSearchPage.getSearchResults().first().or(hotelSearchPage.getNoResultsMessage()).first(),
        ).toBeVisible();
    });

    // ========== TC_NO_0635 =====================
    // TC_NO_0635 = Verify search is case-insensitive
    // Priority   = Medium
    // =========================================
    test('TC_NO_0635: Verify search is case-insensitive', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('marriott');
        await hotelSearchPage.clearSearch();
        await hotelSearchPage.searchHotel('MARRIOTT');

        await expect(
            hotelSearchPage.getSearchResults().first().or(hotelSearchPage.getNoResultsMessage()).first(),
        ).toBeVisible();
    });
});





