/**
 * TEST DATA — Centralized credential constants for the Hotel Login suite.
 *
 * Every spec file used to re-declare `const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!`
 * (and friends) at the top of the file. Import from here instead so there is exactly one place
 * that knows which env var backs which account.
 */

export const CREDENTIALS = {
    // The shared, real, active hotel admin account used by almost every test in this suite.
    admin: {
        username:     process.env.HOTEL_ADMIN_USERNAME!,
        password:     process.env.HOTEL_ADMIN_PASSWORD!,
        propertyCode: process.env.HOTEL_ADMIN_PROPERTY_CODE!,
    },
    deactivatedAdmin: {
        username:     process.env.HOTEL_DEACTIVATED_ADMIN_USERNAME!,
        password:     process.env.HOTEL_DEACTIVATED_ADMIN_PASSWORD!,
        propertyCode: process.env.HOTEL_DEACTIVATED_ADMIN_PROPERTY_CODE!,
    },
    deactivatedUser: {
        username:     process.env.HOTEL_DEACTIVATED_USER_USERNAME!,
        password:     process.env.HOTEL_DEACTIVATED_USER_PASSWORD!,
        propertyCode: process.env.HOTEL_DEACTIVATED_USER_PROPERTY_CODE!,
    },
    // Back Office credentials submitted to the Hotel Login form - used only by the
    // cross-suite "a Back Office user cannot log in via Hotel Login" security check.
    backoffice: {
        email:    process.env.LOGIN_EMAIL!,
        password: process.env.LOGIN_PASSWORD!,
    },
};

// The real mailbox otp-utils.ts polls over IMAP to retrieve OTP codes sent during
// Forgot/Change Password flows — see otp-utils.ts and otp-mutex.ts for how it's consumed.
export const OTP_EMAIL = process.env.HOTEL_OTP_EMAIL!;
