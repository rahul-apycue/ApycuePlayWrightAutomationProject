/**
 * TEST DATA — Centralized constants for all spec files
 *
 * COMPARISON WITH SELENIUM:
 * Selenium  → TestData.java / config.properties / Excel DataProvider
 * Playwright → test-data.ts (TypeScript constants — type-safe and auto-completed)
 *
 * HOW TO USE IN A SPEC FILE:
 *   import { CREDENTIALS, SEARCH, PATTERNS } from './test-data';
 *   await loginPage.login(CREDENTIALS.admin.email, CREDENTIALS.admin.password);
 */

// ==================== CREDENTIALS ====================

export const CREDENTIALS = {
    admin: {
        email:    process.env.LOGIN_EMAIL!,
        password: process.env.LOGIN_PASSWORD!,
    },
    restricted: {
        email:    process.env.RESTRICTED_USER_EMAIL!,
        password: process.env.RESTRICTED_USER_PASSWORD!,
    },
    nonAdmin: {
        email:    process.env.NON_ADMIN_USER_EMAIL!,
        password: process.env.NON_ADMIN_USER_PASSWORD!,
    },
    deactivatedUser: {
        email:    process.env.DEACTIVATED_USER_EMAIL!,
        password: process.env.DEACTIVATED_USER_PASSWORD!,
    },
};

// URL regex patterns — used with expect(page).toHaveURL(PATTERNS.login)
export const PATTERNS = {
    login:              /\/backoffice\/login/,
    loginChoice:        /\/backoffice\/login-choice/,
    dashboard:          /\/backoffice\/dashboard/,
    createHotel:        /\/backoffice\/create-hotel/,
    manageHotels:       /\/backoffice\/manage-hotels/,
    users:              /\/backoffice\/users/,
    manageResellers:    /\/backoffice\/manage-resellers/,
    whiteLabelPartner:  /\/backoffice\/white-label/,
    viewHotel:          /\/backoffice\/view-hotel/,
    manageMedia:        /\/backoffice\/manage-media/,
    taskStatus:         /\/backoffice\/task-status/,
    backoffice:         /\/backoffice\//,
};

// ==================== SEARCH TERMS ====================

export const SEARCH = {
    tenant: {
        valid:          'new',
        byCity:         'Mumbai',
        combined:       'Marriott Mumbai',
        nonExistent:    'xyznonexistenthotel12345',
        specialChars:   '!@#$%',
        xss:            '<script>alert(1)</script>',
        longString:     'a'.repeat(100),
    },
    hotel: {
        byName:         'Taj Mahal Hotel',
        byCity:         'udaipur',
        byState:        'Maharashtra',
        byCountry:      'India',
        combined:       'Marriott Mumbai',
        nonExistent:    'xyznonexistenthotel12345',
    },
    hotelLogin: {
        byCode:         '3',
        byName:         'Marriott',
        byCity:         'Mumbai',
        partial:        'Mar',
        nonExistent:    'xyznonexistent12345',
    },
};

