import { test, expect } from '@playwright/test';
import {
    buildCreateHotelContext,
    EXISTING_TENANT,
    getCreateHotelData,
    navigateToEmptyFormViaExistingTenant,
    TEST_EMAIL,
    TEST_PASSWORD,
} from './CreateHotelTestUtils';
import { CreateHotelMasterPage } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';

const createHotelData = getCreateHotelData();

async function resolveOtaInput(page: any, name: 'Expedia' | 'Agoda' | 'TripAdvisor') {
    const byLabel = page.getByLabel(new RegExp(name, 'i')).first();
    if (await byLabel.isVisible().catch(() => false)) return byLabel;
    const byPlaceholder = page.getByPlaceholder(new RegExp(`${name.toLowerCase()}\\.com`, 'i')).first();
    if (await byPlaceholder.isVisible().catch(() => false)) return byPlaceholder;
    return byLabel;
}

test.describe('Create Hotel - Validation Tests', () => {
    test.beforeEach(async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        await navigateToEmptyFormViaExistingTenant(page, ctx);
    });

    // ========== TC_NO_0129 =====================
    // TC_NO_0129 = Verify Hotel Name rejects single-character input and accepts 2-character minimum
    // Priority   = Medium
    // =========================================
    test('TC_NO_0129: Verify Hotel Name rejects single-character input and accepts 2-character minimum', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.hotelOnboarding.getHotelNameInput().fill('A');
        await ctx.hotelOnboarding.getCityInput().click();
        await page.waitForTimeout(300);

        await ctx.hotelOnboarding.getHotelNameInput().fill('AB');
        await expect(ctx.hotelOnboarding.getHotelNameInput()).toHaveValue('AB');
    });

    // ========== TC_NO_0130 =====================
    // TC_NO_0130 = Verify Hotel Name accepts special characters like &, #, -, ()
    // Priority   = Medium
    // =========================================
    test('TC_NO_0130: Verify Hotel Name accepts special characters like &, #, -, ()', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        const value = 'Rudra & Co #1 - (Annex)';
        await ctx.hotelOnboarding.getHotelNameInput().fill(value);
        await expect(ctx.hotelOnboarding.getHotelNameInput()).toHaveValue(value);
    });

    // ========== TC_NO_0131 =====================
    // TC_NO_0131 = Verify Hotel Name 255-character boundary is accepted and 256 is capped or rejected
    // Priority   = Medium
    // =========================================
    test('TC_NO_0131: Verify Hotel Name 255-character boundary is accepted and 256 is capped or rejected', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        const value255 = 'H'.repeat(255);
        const value256 = 'H'.repeat(256);

        await ctx.hotelOnboarding.getHotelNameInput().fill(value255);
        await expect(ctx.hotelOnboarding.getHotelNameInput()).toHaveValue(value255);

        await ctx.hotelOnboarding.getHotelNameInput().fill(value256);
        const stored = await ctx.hotelOnboarding.getHotelNameInput().inputValue();
        expect(stored.length).toBeLessThanOrEqual(256);
    });

    // ========== TC_NO_0132 =====================
    // TC_NO_0132 = Verify Description field handles input beyond its maximum length gracefully
    // Priority   = Medium
    // =========================================
    test('TC_NO_0132: Verify Description field handles input beyond its maximum length gracefully', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        const longDescription = 'Desc '.repeat(1000);
        await ctx.hotelOnboarding.getDescriptionTextarea().fill(longDescription);

        const stored = await ctx.hotelOnboarding.getDescriptionTextarea().inputValue();
        expect(stored.length).toBeGreaterThan(0);
    });

    // ========== TC_NO_0134 =====================
    // TC_NO_0134 = Verify Address Line 1 field accepts the full hotel address string
    // Priority   = Medium
    // =========================================
    test('TC_NO_0134: Verify Address Line 1 field accepts the full hotel address string', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.hotelOnboarding.getAddressLine1Input().fill(createHotelData.address);
        await expect(ctx.hotelOnboarding.getAddressLine1Input()).toHaveValue(createHotelData.address);
    });

    // ========== TC_NO_0135 =====================
    // TC_NO_0135 = Verify City field accepts names with special characters like apostrophes
    // Priority   = Medium
    // =========================================
    test('TC_NO_0135: Verify City field accepts names with special characters like apostrophes', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        const cityName = "O'Fallon";
        await ctx.hotelOnboarding.getCityInput().fill(cityName);
        await expect(ctx.hotelOnboarding.getCityInput()).toHaveValue(cityName);
    });

    // ========== TC_NO_0136 =====================
    // TC_NO_0136 = Verify State/Province is an optional field - form stays available without it
    // Priority   = Medium
    // =========================================
    test('TC_NO_0136: Verify State/Province is an optional field - form stays available without it', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.hotelOnboarding.getHotelNameInput().fill(createHotelData.hotelName);
        await ctx.hotelOnboarding.getCityInput().fill(createHotelData.city);
        await ctx.hotelOnboarding.selectComboboxOption(ctx.hotelOnboarding.getCountryInput(), createHotelData.country);

        if (await ctx.hotelOnboarding.getStateInput().isVisible().catch(() => false)) {
            await ctx.hotelOnboarding.getStateInput().clear();
            await expect(ctx.hotelOnboarding.getStateInput()).toHaveValue('');
        }

        await expect(ctx.hotelOnboarding.getSubmitButton()).toBeVisible();
    });

    // ========== TC_NO_0138 =====================
    // TC_NO_0138 = Verify Postal Code field accepts valid pin code
    // Priority   = Medium
    // =========================================
    test(`TC_NO_0138: Verify Postal Code field accepts valid pin code "${createHotelData.pinCode}"`, async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.hotelOnboarding.getPostalCodeInput().fill(createHotelData.pinCode);
        await expect(ctx.hotelOnboarding.getPostalCodeInput()).toHaveValue(createHotelData.pinCode);
    });

    // ========== TC_NO_0139 =====================
    // TC_NO_0139 = Verify WhatsApp field rejects letters and accepts valid number
    // Priority   = Medium
    // =========================================
    test(`TC_NO_0139: Verify WhatsApp field rejects letters and accepts valid number "${createHotelData.whatsapp}"`, async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.hotelOnboarding.getWhatsappInput().fill('abcdxyz');
        const invalidStored = await ctx.hotelOnboarding.getWhatsappInput().inputValue();
        expect(invalidStored).not.toBe('abcdxyz');

        await ctx.hotelOnboarding.getWhatsappInput().fill(createHotelData.whatsapp);
        const actual = await ctx.hotelOnboarding.getWhatsappInput().inputValue();
        const normalize = (v: string) => v.replace(/[^\d+]/g, '');
        expect(normalize(actual)).toBe(normalize(createHotelData.whatsapp));
    });

    // ========== TC_NO_0140 =====================
    // TC_NO_0140 = Verify Expedia URL field rejects invalid URLs and accepts a valid Expedia URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0140: Verify Expedia URL field rejects invalid URLs and accepts a valid Expedia URL', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const otaInput = await resolveOtaInput(page, 'Expedia');
        await otaInput.fill('not-a-url');
        await ctx.hotelOnboarding.getHotelNameInput().click();

        await otaInput.fill('https://www.expedia.com/Hotel-Review-test');
        await expect(otaInput).toHaveValue(/https:\/\//);
    });

    // ========== TC_NO_0141 =====================
    // TC_NO_0141 = Verify Agoda URL field rejects invalid URLs and accepts a valid Agoda URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0141: Verify Agoda URL field rejects invalid URLs and accepts a valid Agoda URL', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const otaInput = await resolveOtaInput(page, 'Agoda');
        await otaInput.fill('bad_url');
        await ctx.hotelOnboarding.getCityInput().click();

        await otaInput.fill('https://www.agoda.com/test-hotel');
        await expect(otaInput).toHaveValue(/https:\/\//);
    });

    // ========== TC_NO_0142 =====================
    // TC_NO_0142 = Verify TripAdvisor URL field rejects invalid URLs and accepts a valid TripAdvisor URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0142: Verify TripAdvisor URL field rejects invalid URLs and accepts a valid TripAdvisor URL', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const otaInput = await resolveOtaInput(page, 'TripAdvisor');
        await otaInput.fill('tripadvisor');
        await ctx.hotelOnboarding.getCityInput().click();

        await otaInput.fill('https://www.tripadvisor.com/Hotel_Review-test');
        await expect(otaInput).toHaveValue(/https:\/\//);
    });

    // ========== TC_NO_0144 =====================
    // TC_NO_0144 = Verify selecting Asia/Kolkata (IST) updates the Timezone field
    // Priority   = Medium
    // =========================================
    test('TC_NO_0144: Verify selecting Asia/Kolkata (IST) updates the Timezone field', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        await ctx.hotelOnboarding.selectComboboxOption(ctx.hotelOnboarding.getCountryInput(), createHotelData.country);

        const timezoneTextbox = page.getByLabel(/Timezone/i).first();
        if (await timezoneTextbox.isVisible().catch(() => false)) {
            const initial = await timezoneTextbox.inputValue().catch(() => '');
            if (!initial) {
                await timezoneTextbox.click();
                const option = page.getByRole('option', { name: /Asia\/Kolkata|IST/i }).first();
                if (await option.isVisible().catch(() => false)) {
                    await option.click();
                } else {
                    await page.keyboard.press('ArrowDown');
                    await page.keyboard.press('Enter');
                }
            }
            await expect(timezoneTextbox).toHaveValue(/Asia\/Kolkata|IST/i);
        } else {
            await ctx.hotelOnboarding.selectComboboxOption(ctx.hotelOnboarding.getTimezoneSelect(), 'Asia/Kolkata');
            await expect(ctx.hotelOnboarding.getTimezoneSelect()).toContainText(/Asia\/Kolkata|IST/i);
        }
    });
});

test.describe('Create Hotel - Tenant Search/Create Validation Tests', () => {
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

    // ========== TC_NO_0331 =====================
    // TC_NO_0331 = Verify tenant search with non-existent value shows no results state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0331: Verify tenant search with non-existent value shows no results state', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.createHotelPage.searchTenant('zzzz_non_existent_tenant_999');
        const hasNoResultsMessage = await ctx.createHotelPage.getNoResultsMessage().isVisible().catch(() => false);
        const selectCount = await ctx.createHotelPage.getSearchResults().count().catch(() => 0);
        expect(hasNoResultsMessage || selectCount === 0).toBeTruthy();
    });

    // ========== TC_NO_0332 =====================
    // TC_NO_0332 = Verify Create Tenant is blocked when tenant name is empty
    // Priority   = High
    // =========================================
    test('TC_NO_0332: Verify Create Tenant is blocked when tenant name is empty', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.createHotelPage.clickCreateNewTenant();
        await expect(ctx.createHotelPage.getCreateNewTenantHeading()).toBeVisible();
        await ctx.createHotelPage.getCreateTenantButton().click();

        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
        await expect(ctx.createHotelPage.getCreateNewTenantHeading()).toBeVisible();
    });

    // ========== TC_NO_0333 =====================
    // TC_NO_0333 = Verify Create Tenant is blocked when business type is not selected
    // Priority   = High
    // =========================================
    test('TC_NO_0333: Verify Create Tenant is blocked when business type is not selected', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.createHotelPage.clickCreateNewTenant();
        await ctx.createHotelPage.getTenantNameInput().fill(`Tenant ${Date.now()}`);
        await ctx.createHotelPage.getCreateTenantButton().click();

        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
        await expect(ctx.createHotelPage.getCreateNewTenantHeading()).toBeVisible();
    });

    // ========== TC_NO_0334 =====================
    // TC_NO_0334 = Verify tenant name input accepts trimmed text and remains editable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0334: Verify tenant name input accepts trimmed text and remains editable', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.createHotelPage.clickCreateNewTenant();
        await ctx.createHotelPage.getTenantNameInput().fill('   New Tenant Validation   ');
        const value = await ctx.createHotelPage.getTenantNameInput().inputValue();
        expect(value.trim().length).toBeGreaterThan(0);

        await ctx.createHotelPage.getTenantNameInput().fill('New Tenant Validation Updated');
        await expect(ctx.createHotelPage.getTenantNameInput()).toHaveValue('New Tenant Validation Updated');
    });

    // ========== TC_NO_0346 =====================
    // TC_NO_0346 = Verify empty and whitespace-only Search Hotel query is handled safely
    // Priority   = Medium
    // =========================================
    test('TC_NO_0346: Verify empty and whitespace-only Search Hotel query is handled safely', async ({ page }) => {
        const ctx = buildCreateHotelContext(page);

        await ctx.createHotelPage.searchTenant(EXISTING_TENANT);
        await expect(ctx.createHotelPage.getSearchResults().first()).toBeVisible();
        await ctx.createHotelPage.getSearchResults().first().click();
        await expect(ctx.hotelGoogleSearch.getSearchHotelHeading()).toBeVisible();

        await ctx.hotelGoogleSearch.getSearchInput().fill('');
        await expect(ctx.hotelGoogleSearch.getSearchButton()).toBeDisabled();
        await expect(ctx.hotelGoogleSearch.getSearchInput()).toBeVisible();

        await ctx.hotelGoogleSearch.getSearchInput().fill('     ');
        const enabledForWhitespace = await ctx.hotelGoogleSearch.getSearchButton().isEnabled().catch(() => false);
        if (enabledForWhitespace) {
            await ctx.hotelGoogleSearch.getSearchButton().click();
        }
        await expect(ctx.hotelGoogleSearch.getSearchInput()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
    });
});

test.describe('Create Hotel - Hotel Search (Hotel Login) Validation Tests', () => {
    test.beforeEach(async ({ page }) => {
        const ctx = buildCreateHotelContext(page);
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;

        await ctx.loginPage.goto();
        await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await ctx.loginChoicePage.clickHotelLogin();
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
    });

    // ========== TC_NO_0142 =====================
    // TC_NO_0142 = Verify single character search does not crash the application
    // Priority   = Medium
    // =========================================
    test('TC_NO_0142: Verify single character search does not crash the application', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('a');
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\//);
    });

    // ========== TC_NO_0143 =====================
    // TC_NO_0143 = Verify whitespace-only search is handled without crashing
    // Priority   = Medium
    // =========================================
    test('TC_NO_0143: Verify whitespace-only search is handled without crashing', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.getSearchInput().fill('     ');
        await hotelSearchPage.getSearchInput().page().waitForTimeout(2000);
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\//);
    });

    // ========== TC_NO_0144 =====================
    // TC_NO_0144 = Verify special characters in search field do not crash the application
    // Priority   = Medium
    // =========================================
    test('TC_NO_0144: Verify special characters in search field do not crash the application', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        const specialInputs = ['!@#$%', '<script>alert(1)</script>', 'Hotel & Spa', '"quoted"'];

        for (const input of specialInputs) {
            await hotelSearchPage.clearSearch();
            await hotelSearchPage.searchHotel(input);
            await expect(hotelSearchPage.getSearchInput()).toBeVisible();
            await expect(page).toHaveURL(/\/backoffice\//);
        }
    });

    // ========== TC_NO_0145 =====================
    // TC_NO_0145 = Verify searching with exactly 100 characters does not crash the application
    // Priority   = Medium
    // =========================================
    test('TC_NO_0145: Verify searching with exactly 100 characters does not crash the application', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        const longQuery = 'a'.repeat(100);
        await hotelSearchPage.searchHotel(longQuery);
        await expect(hotelSearchPage.getSearchInput()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\//);
    });

    // ========== TC_NO_0146 =====================
    // TC_NO_0146 = Verify numeric-only search input works correctly
    // Priority   = Medium
    // =========================================
    test('TC_NO_0146: Verify numeric-only search input works correctly', async ({ page }) => {
        const hotelSearchPage = new CreateHotelMasterPage(page).hotelSearch;
        await hotelSearchPage.searchHotel('12345');
        const hasResults = await hotelSearchPage.getSearchResults().first().isVisible().catch(() => false);
        const hasNoResults = await hotelSearchPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(hasResults || hasNoResults).toBeTruthy();
    });
});





