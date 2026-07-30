/**
 * Shared setup/data for the CreateHotel spec files only — kept as its own
 * buildCreateHotelContext() factory (see below) rather than folded into shared/fixtures.ts,
 * since Create Hotel's 3-step flow (tenant -> Google search -> onboarding form) needs 3
 * different page-object sections bundled together, unlike the rest of the suite's simpler
 * one-fixture-per-page pattern.
 */
import { expect, Page } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import {
    CreateHotelMasterPage,
    CreateHotelSection,
    HotelGoogleSearchSection,
    HotelOnboardingSection,
} from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';

export const TEST_EMAIL = process.env.LOGIN_EMAIL!;
export const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;

// A real, pre-existing tenant record used by tests that just need "any existing tenant" rather
// than creating a fresh one — keeps those tests fast and avoids polluting tenant data further.
export const EXISTING_TENANT = 'Testing For Automation';

type CreateHotelData = {
    contactName: string;
    contactPurpose: string;
    totalRooms: string;
    propertyType: string;
    locationSetting: string;
    starRating: string;
    partnerAssociation: string;
    subscriptionPlan: string;
    supportUser: string;
    hotelName: string;
    city: string;
    country: string;
    address: string;
    state: string;
    pinCode: string;
    phone: string;
    email: string;
    whatsapp: string;
    websiteUrl: string;
    facebookUrl: string;
    instagramUrl: string;
    registrationNo: string;
};

export function getCreateHotelData(): CreateHotelData {
    return {
        contactName: 'Rahul Sonawane',
        contactPurpose: 'Main Contact',
        totalRooms: '100',
        propertyType: 'Resort',
        locationSetting: 'City Center',
        starRating: '3',
        partnerAssociation: 'Apycue Technologies Pvt. Ltd.',
        subscriptionPlan: 'TEST PLAN',
        supportUser: 'Rahul Support',
        hotelName: 'Rudraksh Club Resort Ujjain',
        city: 'Ujjain',
        country: 'India',
        address: 'Near Triveni Ghat, Nanakheda, Ujjain',
        state: 'Madhya Pradesh',
        pinCode: '456010',
        phone: '+91 9876543210',
        email: 'rahul.apycue@gmail.com',
        whatsapp: '+91 7698427080',
        websiteUrl: 'https://www.rudrakshresorts.com/',
        facebookUrl: 'https://www.facebook.com/rudrakshresorts',
        instagramUrl: 'https://www.instagram.com/rudrakshresorts',
        registrationNo: '24ABCDE1234F1Z5',
    };
}

const CREATE_HOTEL_DATA = getCreateHotelData();

export type CreateHotelContext = {
    loginPage: LoginPage;
    loginChoicePage: LoginChoicePage;
    dashboardPage: DashboardPage;
    createHotelPage: CreateHotelSection;
    hotelGoogleSearch: HotelGoogleSearchSection;
    hotelOnboarding: HotelOnboardingSection;
};

/**
 * Creates all page objects used in Create Hotel tests from one Playwright page.
 */
export function buildCreateHotelContext(page: Page): CreateHotelContext {
    const createHotelMaster = new CreateHotelMasterPage(page);
    return {
        loginPage: new LoginPage(page),
        loginChoicePage: new LoginChoicePage(page),
        dashboardPage: new DashboardPage(page),
        createHotelPage: createHotelMaster.createHotel,
        hotelGoogleSearch: createHotelMaster.hotelGoogleSearch,
        hotelOnboarding: createHotelMaster.hotelOnboarding,
    };
}

/** Builds a unique, timestamped tenant name so repeated "create a new tenant" test runs never collide. */
function getNewTenantName(): string {
    const now = new Date();
    const dd = now.getDate().toString().padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const mmm = months[now.getMonth()];
    const yyyy = now.getFullYear();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = days[now.getDay()];
    let h = now.getHours();
    const mm = now.getMinutes().toString().padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    const hh = h.toString().padStart(2, '0');
    return `New Tenant ${dd}-${mmm}-${yyyy} ${dayName} ${hh}:${mm} ${ampm}`;
}

/** Shared first steps for every Create Hotel test: log in as admin and land on the Create Hotel page. */
async function loginToCreateHotel(page: Page, ctx: CreateHotelContext) {
    await ctx.loginPage.goto();
    await ctx.loginPage.login(TEST_EMAIL, TEST_PASSWORD);
    await expect(page).toHaveURL(/\/backoffice\/login-choice/);
    await ctx.loginChoicePage.clickBackOfficeLogin();
    await expect(ctx.dashboardPage.getWelcomeHeading()).toBeVisible();
    await ctx.dashboardPage.clickCreateHotel();
    await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
}

/**
 * Flow for validation/navigation/security checks:
 * login -> select existing tenant -> skip Google search -> empty onboarding form.
 */
export async function navigateToEmptyFormViaExistingTenant(page: Page, ctx: CreateHotelContext) {
    await loginToCreateHotel(page, ctx);
    await ctx.createHotelPage.searchTenant(EXISTING_TENANT);
    await expect(ctx.createHotelPage.getSearchResults().first()).toBeVisible();
    await ctx.createHotelPage.getSearchResults().first().click();
    await page.waitForTimeout(2000);
    await ctx.hotelGoogleSearch.clickSkipCreateManually();
    await page.waitForTimeout(1500);
}

/**
 * Flow for end-to-end creation checks:
 * login -> create unique tenant -> select/search hotel -> onboarding form.
 */
export async function navigateToFormViaNewTenant(page: Page, ctx: CreateHotelContext) {
    await loginToCreateHotel(page, ctx);
    await ctx.createHotelPage.clickCreateNewTenant();

    const tenantName = getNewTenantName();
    await ctx.createHotelPage.getTenantNameInput().fill(tenantName);

    await ctx.createHotelPage.getBusinessTypeCombobox().click();
    await page.waitForTimeout(500);
    const resortOption = page.getByRole('option', { name: /Resort/i });
    // Prefer explicit "Resort"; fallback to keyboard selection if option text differs.
    if (await resortOption.isVisible().catch(() => false)) {
        await resortOption.click();
    } else {
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
    }

    await ctx.createHotelPage.getCreateTenantButton().click();
    await page.waitForTimeout(2000);

    await ctx.hotelGoogleSearch.searchHotel(CREATE_HOTEL_DATA.hotelName);
    await page.waitForTimeout(3000);
    // Some environments do not return Google results consistently.
    const hasResult = await ctx.hotelGoogleSearch.getSelectButtons().first().isVisible().catch(() => false);
    if (hasResult) {
        await ctx.hotelGoogleSearch.getSelectButtons().first().click();
    } else {
        await ctx.hotelGoogleSearch.clickSkipCreateManually();
    }
    await page.waitForTimeout(2000);
}

/**
 * Fills only the onboarding form fields required to submit successfully, skipping optional
 * ones — used by tests that just need a valid submission, not full field coverage (see
 * fillAllFields() below for that). Every field is guarded by an isVisible() check since which
 * fields render varies between form build variants.
 */
export async function fillMandatoryFields(page: Page, ctx: CreateHotelContext) {
    const h = ctx.hotelOnboarding;

    // Basic info (required)
    await h.getHotelNameInput().fill(CREATE_HOTEL_DATA.hotelName);
    if (await h.getTotalRoomsInput().isVisible().catch(() => false)) {
        await h.getTotalRoomsInput().fill(CREATE_HOTEL_DATA.totalRooms);
    }
    await h.selectComboboxOption(h.getPropertyTypeSelect(), CREATE_HOTEL_DATA.propertyType);
    await h.selectComboboxOption(h.getLocationSettingSelect(), CREATE_HOTEL_DATA.locationSetting);

    // Address (required)
    if (await h.getAddressLine1Input().isVisible().catch(() => false)) {
        await h.getAddressLine1Input().fill(CREATE_HOTEL_DATA.address);
    }
    await h.getCityInput().fill(CREATE_HOTEL_DATA.city);
    if (await h.getStateInput().isVisible().catch(() => false)) {
        await h.getStateInput().fill(CREATE_HOTEL_DATA.state);
    }
    await h.selectComboboxOption(h.getCountryInput(), CREATE_HOTEL_DATA.country);

    // Timezone is required in current form variant
    if (await h.getTimezoneSelect().isVisible().catch(() => false)) {
        await h.selectComboboxOption(h.getTimezoneSelect(), 'Asia/Kolkata');
    }

    // Contact rows (required)
    if (await h.getPhoneInput().isVisible().catch(() => false)) {
        await h.getPhoneInput().fill(CREATE_HOTEL_DATA.phone);
    }
    if (await h.getPhoneContactNameInput().isVisible().catch(() => false)) {
        await h.getPhoneContactNameInput().fill(CREATE_HOTEL_DATA.contactName);
    }
    await h.selectComboboxOption(h.getPhoneContactPurposeSelect(), CREATE_HOTEL_DATA.contactPurpose);

    if (await h.getEmailInput().isVisible().catch(() => false)) {
        await h.getEmailInput().fill(CREATE_HOTEL_DATA.email);
    }
    if (await h.getEmailContactNameInput().isVisible().catch(() => false)) {
        await h.getEmailContactNameInput().fill(CREATE_HOTEL_DATA.contactName);
    }
    await h.selectComboboxOption(h.getEmailContactPurposeSelect(), CREATE_HOTEL_DATA.contactPurpose);
    // Fallback for UI variants where row-level contact locators are not stable.
    const contactNameInputs = page.getByLabel(/Contact person name \*/i);
    const contactCount = await contactNameInputs.count().catch(() => 0);
    for (let i = 0; i < contactCount; i++) {
        const input = contactNameInputs.nth(i);
        if (await input.isVisible().catch(() => false)) {
            const current = await input.inputValue().catch(() => '');
            if (current.trim().length < 3) {
                await input.fill(CREATE_HOTEL_DATA.contactName);
            }
        }
    }
    const contactNameByPlaceholder = page.getByPlaceholder(/Contact person name/i);
    const placeholderCount = await contactNameByPlaceholder.count().catch(() => 0);
    for (let i = 0; i < placeholderCount; i++) {
        const input = contactNameByPlaceholder.nth(i);
        if (await input.isVisible().catch(() => false)) {
            const current = await input.inputValue().catch(() => '');
            if (current.trim().length < 3) {
                await input.fill(CREATE_HOTEL_DATA.contactName);
            }
        }
    }
    const emailPurposeFallback = page.getByRole('combobox').filter({ hasText: /Select purpose/i }).first();
    if (await emailPurposeFallback.isVisible().catch(() => false)) {
        await h.selectComboboxOption(emailPurposeFallback, CREATE_HOTEL_DATA.contactPurpose);
    }

    // Registration is required in current form variant.
    if (await h.getRegistrationInput().isVisible().catch(() => false)) {
        await h.getRegistrationInput().fill(CREATE_HOTEL_DATA.registrationNo);
    }

    // Social/contact URLs requested for TC_NO_0147 and TC_NO_0148 flows.
    if (await h.getWebsiteInput().isVisible().catch(() => false)) {
        await h.getWebsiteInput().fill(CREATE_HOTEL_DATA.websiteUrl);
    }
    const facebookInput = page.getByLabel(/Facebook URL/i).first();
    if (await facebookInput.isVisible().catch(() => false)) {
        await facebookInput.fill(CREATE_HOTEL_DATA.facebookUrl);
    }
    const instagramInput = page.getByLabel(/Instagram URL/i).first();
    if (await instagramInput.isVisible().catch(() => false)) {
        await instagramInput.fill(CREATE_HOTEL_DATA.instagramUrl);
    }

    await page.waitForTimeout(300);
}

/**
 * Fills optional + mandatory fields and safely skips fields not rendered in a given build.
 */
export async function fillAllFields(page: Page, ctx: CreateHotelContext) {
    const h = ctx.hotelOnboarding;

    await h.getHotelNameInput().fill(CREATE_HOTEL_DATA.hotelName);
    await h.selectComboboxOption(h.getStarRatingSelect(), CREATE_HOTEL_DATA.starRating);

    if (await h.getDescriptionTextarea().isVisible().catch(() => false)) {
        await h.getDescriptionTextarea().fill('A luxury resort at Triveni Sangam with modern amenities.');
    }

    if (await h.getTotalRoomsInput().isVisible().catch(() => false)) {
        await h.getTotalRoomsInput().fill(CREATE_HOTEL_DATA.totalRooms);
    }

    await h.selectComboboxOption(h.getPropertyTypeSelect(), CREATE_HOTEL_DATA.propertyType);
    await h.selectComboboxOption(h.getLocationSettingSelect(), CREATE_HOTEL_DATA.locationSetting);

    if (await h.getAddressLine1Input().isVisible().catch(() => false)) {
        await h.getAddressLine1Input().fill(CREATE_HOTEL_DATA.address);
    }
    await h.getCityInput().fill(CREATE_HOTEL_DATA.city);

    if (await h.getStateInput().isVisible().catch(() => false)) {
        await h.getStateInput().fill(CREATE_HOTEL_DATA.state);
    }

    await h.selectComboboxOption(h.getCountryInput(), CREATE_HOTEL_DATA.country);

    if (await h.getPostalCodeInput().isVisible().catch(() => false)) {
        await h.getPostalCodeInput().fill(CREATE_HOTEL_DATA.pinCode);
    }

    if (await h.getPhoneInput().isVisible().catch(() => false)) {
        await h.getPhoneInput().fill(CREATE_HOTEL_DATA.phone);
    }

    if (await h.getPhoneContactNameInput().isVisible().catch(() => false)) {
        await h.getPhoneContactNameInput().fill(CREATE_HOTEL_DATA.contactName);
    }
    await h.selectComboboxOption(h.getPhoneContactPurposeSelect(), CREATE_HOTEL_DATA.contactPurpose);

    if (await h.getEmailInput().isVisible().catch(() => false)) {
        await h.getEmailInput().fill(CREATE_HOTEL_DATA.email);
    }

    if (await h.getEmailContactNameInput().isVisible().catch(() => false)) {
        await h.getEmailContactNameInput().fill(CREATE_HOTEL_DATA.contactName);
    }
    await h.selectComboboxOption(h.getEmailContactPurposeSelect(), CREATE_HOTEL_DATA.contactPurpose);
    // Fallback for UI variants where email row controls are not resolved by primary locators.
    const emailContactNameFallback = page.getByLabel(/Contact person name \*/i).nth(1);
    if (await emailContactNameFallback.isVisible().catch(() => false)) {
        const current = await emailContactNameFallback.inputValue().catch(() => '');
        if (current.trim().length < 3) {
            await emailContactNameFallback.fill(CREATE_HOTEL_DATA.contactName);
        }
    }
    const contactNameByPlaceholder = page.getByPlaceholder(/Contact person name/i);
    const placeholderCount = await contactNameByPlaceholder.count().catch(() => 0);
    for (let i = 0; i < placeholderCount; i++) {
        const input = contactNameByPlaceholder.nth(i);
        if (await input.isVisible().catch(() => false)) {
            const current = await input.inputValue().catch(() => '');
            if (current.trim().length < 3) {
                await input.fill(CREATE_HOTEL_DATA.contactName);
            }
        }
    }
    const emailPurposeFallback = page.getByRole('combobox').filter({ hasText: /Select purpose/i }).first();
    if (await emailPurposeFallback.isVisible().catch(() => false)) {
        await h.selectComboboxOption(emailPurposeFallback, CREATE_HOTEL_DATA.contactPurpose);
    }

    if (await h.getWhatsappInput().isVisible().catch(() => false)) {
        await h.getWhatsappInput().fill(CREATE_HOTEL_DATA.whatsapp);
    }

    if (await h.getWebsiteInput().isVisible().catch(() => false)) {
        await h.getWebsiteInput().fill(CREATE_HOTEL_DATA.websiteUrl);
        await h.getHotelNameInput().click(); // blur website field to trigger validation state
        // In some environments, external reachability checks fail and block submit.
        // Clear the optional website field when this transient validator appears.
        const websiteError = page.getByText(/Website is not reachable|Invalid website/i).first();
        if (await websiteError.isVisible().catch(() => false)) {
            await h.getWebsiteInput().clear();
            await h.getHotelNameInput().click();
            await page.waitForTimeout(500);
        }
    }
    const facebookInput = page.getByLabel(/Facebook URL/i).first();
    if (await facebookInput.isVisible().catch(() => false)) {
        await facebookInput.fill(CREATE_HOTEL_DATA.facebookUrl);
    }
    const instagramInput = page.getByLabel(/Instagram URL/i).first();
    if (await instagramInput.isVisible().catch(() => false)) {
        await instagramInput.fill(CREATE_HOTEL_DATA.instagramUrl);
    }

    if (await h.getFindOtaUrlsButton().isVisible().catch(() => false)) {
        await h.getFindOtaUrlsButton().click();
        await page.waitForTimeout(4000);
    }

    await h.selectComboboxOption(h.getTimezoneSelect(), 'Asia/Kolkata');

    if (await h.getRegistrationInput().isVisible().catch(() => false)) {
        await h.getRegistrationInput().fill(CREATE_HOTEL_DATA.registrationNo);
    }

    await h.selectComboboxOption(h.getPartnerAssociationSelect(), CREATE_HOTEL_DATA.partnerAssociation);
    await h.selectComboboxOption(h.getSubscriptionPlanSelect(), CREATE_HOTEL_DATA.subscriptionPlan);
    await h.selectComboboxOption(h.getSupportUserSelect(), CREATE_HOTEL_DATA.supportUser);
    await page.waitForTimeout(500);
}




