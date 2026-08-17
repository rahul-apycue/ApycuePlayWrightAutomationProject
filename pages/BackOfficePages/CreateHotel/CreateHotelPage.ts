import { Locator, Page } from '@playwright/test';
import { settleAfterSearch } from '../../shared/wait-utils';

/**
 * This file models the whole "Create Hotel" journey as 4 sequential sections, plus a 5th
 * (hotelSearch) that's a related-but-separate feature reached via LoginChoice rather than
 * Create Hotel itself. All 4 flow sections are exposed off ONE CreateHotelMasterPage instance
 * (see the class near the bottom) rather than 4 separate page-object classes, because a single
 * test typically walks through several of them in the same session and needs to share `page`:
 *   1. createHotel        — Step 1: search for/select a tenant, or register a brand-new one.
 *   2. hotelGoogleSearch   — Step 2: search Google for the hotel to auto-fill details, or skip.
 *   3. hotelOnboarding     — Step 3: the (possibly pre-filled) full hotel details form + submit.
 *   4. hotelSearch         — Unrelated to Create Hotel: the Hotel Login search page reached from
 *                            LoginChoice's "Hotel Login" button. Lives here only because it
 *                            shares the same CreateHotelMasterPage constructor convenience.
 *
 * Each section's shape is declared as a plain TypeScript type (not a class) and built as an
 * object literal in the constructor below — CreateHotelSection/HotelGoogleSearchSection/
 * HotelOnboardingSection/HotelSearchSection describe what methods/locators each section exposes.
 */
export type CreateHotelSection = {
    goto: () => Promise<void>;
    searchTenant: (query: string) => Promise<void>;
    clearSearch: () => Promise<void>;
    clickCreateNewTenant: () => Promise<void>;
    getPageHeading: () => Locator;
    getPageSubtext: () => Locator;
    getSearchHeading: () => Locator;
    getSearchSubtext: () => Locator;
    getSearchInput: () => Locator;
    getCreateNewTenantButton: () => Locator;
    getSupportText: () => Locator;
    getCreateNewTenantHeading: () => Locator;
    getCreateNewTenantSubtext: () => Locator;
    getTenantNameLabel: () => Locator;
    getTenantNameInput: () => Locator;
    getBusinessTypeLabel: () => Locator;
    getBusinessTypeCombobox: () => Locator;
    getCancelButton: () => Locator;
    getCreateTenantButton: () => Locator;
    getSearchResultsCount: () => Locator;
    getSearchResults: () => Locator;
    getFirstResultName: () => Locator;
    getNoResultsMessage: () => Locator;
};

export type HotelGoogleSearchSection = {
    searchHotel: (query: string) => Promise<void>;
    clearSearch: () => Promise<void>;
    clickBackToTenant: () => Promise<void>;
    clickSkipCreateManually: () => Promise<void>;
    getSearchHotelHeading: () => Locator;
    getSearchSubtext: () => Locator;
    getSearchInput: () => Locator;
    getSearchButton: () => Locator;
    getBackToTenantButton: () => Locator;
    getTenantBadge: () => Locator;
    getSkipCreateManuallyButton: () => Locator;
    getResultsCount: () => Locator;
    getHotelCards: () => Locator;
    getSelectButtons: () => Locator;
    getHotelName: (index: number) => Locator;
    getHotelLocation: (index: number) => Locator;
};

export type HotelOnboardingSection = {
    getPageHeading: () => Locator;
    getTenantBadge: () => Locator;
    getBackToSearchButton: () => Locator;
    getBasicInfoHeading: () => Locator;
    getHotelNameInput: () => Locator;
    getHotelCodeInput: () => Locator;
    getStarRatingSelect: () => Locator;
    getDescriptionTextarea: () => Locator;
    getTotalRoomsInput: () => Locator;
    getPropertyTypeSelect: () => Locator;
    getLocationSettingSelect: () => Locator;
    getAddressHeading: () => Locator;
    getAddressLine1Input: () => Locator;
    getCityInput: () => Locator;
    getStateInput: () => Locator;
    getCountryInput: () => Locator;
    getPostalCodeInput: () => Locator;
    getContactHeading: () => Locator;
    getPhoneInput: () => Locator;
    getPhoneContactNameInput: () => Locator;
    getPhoneContactPurposeSelect: () => Locator;
    getAddPhoneButton: () => Locator;
    getEmailInput: () => Locator;
    getEmailContactNameInput: () => Locator;
    getEmailContactPurposeSelect: () => Locator;
    getAddEmailButton: () => Locator;
    getWhatsappInput: () => Locator;
    getWebsiteInput: () => Locator;
    getFindOtaUrlsButton: () => Locator;
    getBookingComUrlInput: () => Locator;
    getExpediaUrlInput: () => Locator;
    getAirbnbUrlInput: () => Locator;
    getAgodaUrlInput: () => Locator;
    getTripadvisorUrlInput: () => Locator;
    getOtaUrlInput: (otaName: string) => Locator;
    getTimezoneSelect: () => Locator;
    getRegistrationInput: () => Locator;
    getPartnerAssociationSelect: () => Locator;
    getSubscriptionPlanSelect: () => Locator;
    getSupportUserSelect: () => Locator;
    getSubmitButton: () => Locator;
    getCancelButton: () => Locator;
    getSuccessToast: () => Locator;
    getErrorToast: () => Locator;
    getSuccessHeading: () => Locator;
    getSuccessSubText: () => Locator;
    getSuccessHotelNameDetail: () => Locator;
    getSuccessHotelCodeDetail: () => Locator;
    getSuccessLocationDetail: () => Locator;
    getContinueToDataDiscoveryButton: () => Locator;
    getOnboardAnotherHotelButton: () => Locator;
    getFieldError: (fieldLabel: string) => Locator;
    getAnyValidationError: () => Locator;
    getSectionHeading: (name: string) => Locator;
    selectComboboxOption: (trigger: Locator, optionText: string) => Promise<void>;
};

export type HotelSearchSection = {
    searchHotel: (query: string) => Promise<void>;
    clearSearch: () => Promise<void>;
    clickBackButton: () => Promise<void>;
    getPageHeading: () => Locator;
    getPageSubtext: () => Locator;
    getSearchInput: () => Locator;
    getBackButton: () => Locator;
    getSearchResults: () => Locator;
    getNoResultsMessage: () => Locator;
};

// Backward-compatible type aliases for existing tests.
export type CreateHotelPage = CreateHotelSection;
export type HotelGoogleSearchPage = HotelGoogleSearchSection;
export type HotelOnboardingPage = HotelOnboardingSection;
export type HotelSearchPage = HotelSearchSection;

/** Constructs all 4 flow sections (see file header) bound to one shared `page`. */
export class CreateHotelMasterPage {
    private readonly page: Page;

    public readonly createHotel: CreateHotelSection;
    public readonly hotelGoogleSearch: HotelGoogleSearchSection;
    public readonly hotelOnboarding: HotelOnboardingSection;
    public readonly hotelSearch: HotelSearchSection;

    constructor(page: Page) {
        this.page = page;

        // ---- Step 1: Tenant Search / Create New Tenant ----
        this.createHotel = {
            goto: async () => { await this.page.goto('/backoffice/create-hotel'); },
            searchTenant: async (query: string) => {
                await this.page.getByPlaceholder('Enter tenant name...').fill(query);
                await settleAfterSearch(this.page, this.createHotel.getSearchResults());
            },
            clearSearch: async () => { await this.page.getByPlaceholder('Enter tenant name...').clear(); },
            clickCreateNewTenant: async () => { await this.page.getByRole('button', { name: 'Create New Tenant' }).click(); },
            getPageHeading: () => this.page.getByRole('heading', { name: 'Create Hotel' }),
            getPageSubtext: () => this.page.getByText('Search for existing tenant or create a new one'),
            getSearchHeading: () => this.page.getByRole('heading', { name: 'Search for Tenant' }),
            getSearchSubtext: () => this.page.getByText('Search by tenant name, hotel code, or hotel name'),
            getSearchInput: () => this.page.getByPlaceholder('Enter tenant name...'),
            getCreateNewTenantButton: () => this.page.getByRole('button', { name: 'Create New Tenant' }),
            getSupportText: () => this.page.getByText('Need help? Contact support at support@apycue.com'),
            getCreateNewTenantHeading: () => this.page.getByRole('heading', { name: /Create New Tenant|New Tenant/i }),
            getCreateNewTenantSubtext: () => this.page.getByText('Register a new business to the platform'),
            getTenantNameLabel: () => this.page.getByText('Tenant Name *'),
            getTenantNameInput: () => this.page.getByLabel(/Tenant Name|Name/i).first(),
            getBusinessTypeLabel: () => this.page.getByText('Business Type *'),
            getBusinessTypeCombobox: () => this.page.getByRole('combobox').filter({ hasText: /Select business type/i }).first(),
            getCancelButton: () => this.page.getByRole('button', { name: /Cancel/i }),
            getCreateTenantButton: () => this.page.getByRole('button', { name: /Create Tenant/i }),
            getSearchResultsCount: () => this.page.getByText(/Found \d+ tenant/),
            getSearchResults: () => this.page.getByRole('button', { name: 'Select' }),
            // Fragile: no stable card container class, so this matches ANY card-ish element
            // that contains a "Select" button rather than a dedicated tenant-name locator.
            getFirstResultName: () => this.page.locator('.rounded-lg, [class*="border"]').filter({ hasText: 'Select' }).first(),
            getNoResultsMessage: () => this.page.getByText(/No tenant|no result/i),
        };

        // ---- Step 2: Google-assisted hotel search (or skip straight to onboarding) ----
        this.hotelGoogleSearch = {
            searchHotel: async (query: string) => {
                await this.page.getByPlaceholder('Search hotel name or location...').fill(query);
                await this.page.getByRole('button', { name: 'Search' }).click();
                await settleAfterSearch(this.page, this.hotelGoogleSearch.getHotelCards(), 15000);
            },
            clearSearch: async () => { await this.page.getByPlaceholder('Search hotel name or location...').clear(); },
            clickBackToTenant: async () => { await this.page.getByRole('button', { name: 'Back to Tenant Selection' }).click(); },
            clickSkipCreateManually: async () => { await this.page.getByRole('button', { name: /Skip\s*&\s*Create Manually|Create Hotel Manually/i }).click(); },
            getSearchHotelHeading: () => this.page.getByRole('heading', { name: 'Search Hotel' }),
            getSearchSubtext: () => this.page.getByText('Find your hotel on Google to auto-fill details, or create manually'),
            getSearchInput: () => this.page.getByPlaceholder('Search hotel name or location...'),
            getSearchButton: () => this.page.getByRole('button', { name: 'Search' }),
            getBackToTenantButton: () => this.page.getByRole('button', { name: 'Back to Tenant Selection' }),
            getTenantBadge: () => this.page.locator('.rounded-full').filter({ hasText: 'Tenant:' }),
            getSkipCreateManuallyButton: () => this.page.getByRole('button', { name: /Skip\s*&\s*Create Manually|Create Hotel Manually/i }),
            getResultsCount: () => this.page.getByText(/Found \d+ hotel/),
            getHotelCards: () => this.page.locator('.rounded-lg.group.cursor-pointer'),
            getSelectButtons: () => this.page.locator('.rounded-lg.group.cursor-pointer button:has-text("Select")'),
            getHotelName: (index: number) => this.page.locator('.rounded-lg.group.cursor-pointer').nth(index).locator('h4'),
            // "location_on" is the Material icon glyph name preceding the location text —
            // walks up to the parent to get the icon+text pair together, not just the icon.
            getHotelLocation: (index: number) => this.page.locator('.rounded-lg.group.cursor-pointer').nth(index).locator('text=location_on').locator('..'),
        };

        // ---- Step 3: full hotel details form (pre-filled from Google if that path was taken) ----
        this.hotelOnboarding = {
            getPageHeading: () => this.page.getByRole('heading', { name: /Hotel Onboarding Form/i }),
            getTenantBadge: () => this.page.locator('.rounded-full').filter({ hasText: 'Tenant:' }),
            getBackToSearchButton: () => this.page.getByRole('button', { name: /Back to Search/i }).first(),
            getBasicInfoHeading: () => this.page.getByRole('heading', { name: /Basic Information/i }),
            getHotelNameInput: () => this.page.getByLabel(/Hotel Name/i),
            getHotelCodeInput: () => this.page.getByLabel(/Hotel Code/i),
            getStarRatingSelect: () => this.page.locator('label:has-text("Star Rating")').locator('xpath=following::*[@role="combobox" or self::select][1]'),
            getDescriptionTextarea: () => this.page.getByLabel(/Description/i),
            getTotalRoomsInput: () => this.page.getByLabel(/Total Rooms/i),
            getPropertyTypeSelect: () => this.page.locator('label').filter({ hasText: /Property Type/i }).locator('xpath=following::*[@role="combobox"][1]'),
            getLocationSettingSelect: () => this.page.locator('label').filter({ hasText: /Location.*Setting|Setting.*Location/i }).locator('xpath=following::*[@role="combobox"][1]'),
            getAddressHeading: () => this.page.getByText('Address Information').first(),
            getAddressLine1Input: () => this.page.getByLabel(/Address/i).first(),
            getCityInput: () => this.page.getByLabel(/City/i),
            getStateInput: () => this.page.getByLabel(/State/i),
            getCountryInput: () => this.page.locator('label').filter({ hasText: /Country/i }).locator('xpath=following::*[@role="combobox"][1]'),
            getPostalCodeInput: () => this.page.getByLabel(/Postal Code|ZIP/i),
            getContactHeading: () => this.page.getByText('Contact Information').first(),
            getPhoneInput: () => this.page.locator('input[type="tel"]').first(),
            getPhoneContactNameInput: () => this.page.getByLabel(/Contact person name/i).first(),
            getPhoneContactPurposeSelect: () => this.page.getByRole('combobox').filter({ hasText: /Select purpose/i }).first(),
            getAddPhoneButton: () => this.page.getByRole('button', { name: /\+\s*Add Phone/i }),
            getEmailInput: () => this.page.locator('input[type="email"]').first(),
            // Phone and Email sections repeat the same "Contact person name" / "Select purpose"
            // labels — Phone's pair is .first(), Email's is .nth(1), since both sit on one page.
            getEmailContactNameInput: () => this.page.getByLabel(/Contact person name/i).nth(1),
            getEmailContactPurposeSelect: () => this.page.getByRole('combobox').filter({ hasText: /Select purpose/i }).nth(1),
            getAddEmailButton: () => this.page.getByRole('button', { name: /\+\s*Add Email/i }),
            getWhatsappInput: () => this.page.getByLabel(/WhatsApp/i),
            getWebsiteInput: () => this.page.getByLabel(/Website URL|Website/i),
            getFindOtaUrlsButton: () => this.page.getByRole('button', { name: /Find OTA URLs/i }),
            getBookingComUrlInput: () => this.page.getByLabel(/Booking\.com/i),
            getExpediaUrlInput: () => this.page.getByLabel(/Expedia/i),
            getAirbnbUrlInput: () => this.page.getByLabel(/Airbnb/i),
            getAgodaUrlInput: () => this.page.getByLabel(/Agoda/i),
            getTripadvisorUrlInput: () => this.page.getByLabel(/TripAdvisor/i),
            getOtaUrlInput: (otaName: string) => this.page.getByLabel(new RegExp(otaName, 'i')),
            getTimezoneSelect: () => this.page.locator('label').filter({ hasText: /Timezone/i }).locator('xpath=following::*[@role="combobox" or self::select][1]'),
            getRegistrationInput: () => this.page.getByLabel(/Registration|Licensing/i).first(),
            getPartnerAssociationSelect: () => this.page.locator('label').filter({ hasText: /Partner Association/i }).locator('xpath=following::*[@role="combobox"][1]'),
            getSubscriptionPlanSelect: () => this.page.locator('label').filter({ hasText: /Subscription Plan/i }).locator('xpath=following::*[@role="combobox"][1]'),
            getSupportUserSelect: () => this.page.locator('label').filter({ hasText: /Support User/i }).locator('xpath=following::*[@role="combobox"][1]'),
            getSubmitButton: () => this.page.getByRole('button', { name: /Submit|Create Hotel|Save/i }),
            getCancelButton: () => this.page.getByRole('button', { name: 'Cancel' }),
            getSuccessToast: () => this.page.getByText(/Hotel created|created successfully|success/i),
            getErrorToast: () => this.page.getByText(/error|failed|required/i).first(),
            getSuccessHeading: () => this.page.getByRole('heading', { name: /Hotel Created Successfully/i }),
            getSuccessSubText: () => this.page.getByText(/has been added to the platform/i),
            getSuccessHotelNameDetail: () => this.page.locator('span.text-sm.font-semibold').filter({ hasText: /Club|Resort|Hotel/i }).first(),
            getSuccessHotelCodeDetail: () => this.page.locator('div').filter({ hasText: /Hotel Code:/i }).locator('span.text-sm.font-semibold').first(),
            getSuccessLocationDetail: () => this.page.locator('div').filter({ hasText: /Location:/i }).locator('span.text-sm.font-semibold').first(),
            getContinueToDataDiscoveryButton: () => this.page.getByRole('button', { name: /Continue to Data Discovery/i }),
            getOnboardAnotherHotelButton: () => this.page.getByRole('button', { name: /Onboard Another Hotel/i }),
            // Finds a field's validation message by walking up from its own label text to the
            // parent, then looking for a role="alert" inside — there's no direct label→error link.
            getFieldError: (fieldLabel: string) => this.page.locator(`text=${fieldLabel}`).locator('..').getByRole('alert'),
            getAnyValidationError: () => this.page.locator('[role="alert"], .text-red-500, .text-destructive, [class*="error"]').first(),
            getSectionHeading: (name: string) => this.page.getByRole('heading', { name: new RegExp(name, 'i') }),
            selectComboboxOption: async (trigger: Locator, optionText: string) => this.selectComboboxOption(trigger, optionText),
        };

        // ---- Hotel Login search (unrelated feature, see file header) ----
        this.hotelSearch = {
            searchHotel: async (query: string) => {
                await this.page.getByPlaceholder('Search by name, code, or city...').fill(query);
                await settleAfterSearch(this.page, this.hotelSearch.getSearchResults());
            },
            clearSearch: async () => { await this.page.getByPlaceholder('Search by name, code, or city...').clear(); },
            clickBackButton: async () => { await this.page.getByRole('button', { name: 'Back' }).click(); },
            getPageHeading: () => this.page.getByText('Hotel Login'),
            getPageSubtext: () => this.page.getByText('Search and click on a hotel to login instantly'),
            getSearchInput: () => this.page.getByPlaceholder('Search by name, code, or city...'),
            getBackButton: () => this.page.getByRole('button', { name: 'Back' }),
            getSearchResults: () => this.page.locator('[class*="rounded-lg border"]').filter({ hasText: /Hotel Code/ }),
            getNoResultsMessage: () => this.page.getByText('No hotels found'),
        };
    }

    /** Opens a combobox and picks a named option; falls back to keyboard nav if the option isn't found by role, and no-ops entirely if the trigger isn't even visible (many onboarding-form comboboxes are conditionally rendered). */
    private async selectComboboxOption(trigger: Locator, optionText: string) {
        // Many onboarding-form comboboxes are conditionally rendered (e.g. State/Province for
        // some countries) — a genuinely absent trigger is a legitimate no-op, not a hedge, since
        // callers use this for optional fields whose presence is only known at runtime.
        if (!(await trigger.isVisible())) return;

        await trigger.click();
        const option = this.page.getByRole('option', { name: new RegExp(optionText, 'i') }).first();
        // Deliberately strict: this previously fell back to ArrowDown+Enter when the named option
        // wasn't found, which silently selected whatever happened to be first in the list — a
        // test asking for "India" could silently get "Afghanistan" and still pass.
        await option.click();
    }
}
