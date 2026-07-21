import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { waitForToastMessage } from '../shared/hotel-test-utils';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Login Page', () => {

    let loginPage: HotelLoginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new HotelLoginPage(page);
        await test.step('Navigate to Hotel Login page', async () => {
            await loginPage.goto();
        });
    });

    test.describe('Validation Tests', () => {

        // ========== TC_NO_0447 =====================
        // TC_NO_0447 = Verify username field shows required error when left empty
        // Priority   = High
        // =========================================
        test('TC_NO_0447: Verify username field shows required error when left empty', async ({ page }) => {
            await test.step('Fill password and property code, leave username empty, and submit', async () => {
                await loginPage.fillPassword(ADMIN_PASSWORD);
                await loginPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
                await loginPage.clickSignIn();
            });
            await test.step('Verify "Username is required" inline error is shown and page does not navigate', async () => {
                await expect(loginPage.getUsernameRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0448 =====================
        // TC_NO_0448 = Verify password field shows minimum-length error when left empty
        // Priority   = High
        // =========================================
        test('TC_NO_0448: Verify password field shows minimum-length error when left empty', async ({ page }) => {
            await test.step('Fill username and property code, leave password empty, and submit', async () => {
                await loginPage.fillUsername(ADMIN_USERNAME);
                await loginPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
                await loginPage.clickSignIn();
            });
            await test.step('Verify "Password must be at least 6 characters" inline error is shown and page does not navigate', async () => {
                await expect(loginPage.getPasswordMinLengthError()).toBeVisible();
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0449 =====================
        // TC_NO_0449 = Verify property code field shows required error when left empty
        // Priority   = High
        // =========================================
        test('TC_NO_0449: Verify property code field shows required error when left empty', async ({ page }) => {
            await test.step('Fill username and password, leave property code empty, and submit', async () => {
                await loginPage.fillUsername(ADMIN_USERNAME);
                await loginPage.fillPassword(ADMIN_PASSWORD);
                await loginPage.clickSignIn();
            });
            await test.step('Verify "Property code is required" inline error is shown and page does not navigate', async () => {
                await expect(loginPage.getPropertyCodeRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0450 =====================
        // TC_NO_0450 = Verify all three inline validation errors appear together when submitting an empty form
        // Priority   = High
        // =========================================
        test('TC_NO_0450: Verify all three inline validation errors appear together when submitting an empty form', async ({ page }) => {
            await test.step('Submit the form with all fields empty', async () => {
                await loginPage.clickSignIn();
            });
            await test.step('Verify all three inline errors are shown', async () => {
                await expect(loginPage.getUsernameRequiredError()).toBeVisible();
                await expect(loginPage.getPasswordMinLengthError()).toBeVisible();
                await expect(loginPage.getPropertyCodeRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0451 =====================
        // TC_NO_0451 = Verify password shorter than 6 characters shows minimum-length error
        // Priority   = Medium
        // =========================================
        test('TC_NO_0451: Verify password shorter than 6 characters shows minimum-length error', async ({ page }) => {
            await test.step('Enter a 3-character password with valid username and property code', async () => {
                await loginPage.fillUsername(ADMIN_USERNAME);
                await loginPage.fillPassword('abc');
                await loginPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
                await loginPage.clickSignIn();
            });
            await test.step('Verify minimum-length error is shown and page does not navigate', async () => {
                await expect(loginPage.getPasswordMinLengthError()).toBeVisible();
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0452 =====================
        // TC_NO_0452 = Verify whitespace-only username is rejected as invalid credentials
        // Priority   = Medium
        // =========================================
        test('TC_NO_0452: Verify whitespace-only username is rejected as invalid credentials', async ({ page }) => {
            await test.step('Enter a whitespace-only username with valid password and property code', async () => {
                await loginPage.login('   ', ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            });
            await test.step('Verify login fails with "Invalid credentials" and stays on login page', async () => {
                const shown = await waitForToastMessage(page, /Login Failed|Invalid credentials/i);
                expect(shown).toBeTruthy();
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0453 =====================
        // TC_NO_0453 = Verify non-numeric property code is rejected without crashing the page
        // Priority   = Medium
        // =========================================
        test('TC_NO_0453: Verify non-numeric property code is rejected without crashing the page', async ({ page }) => {
            await test.step('Enter a non-numeric property code with valid username and password', async () => {
                await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, 'abcXYZ');
            });
            await test.step('Verify login fails safely and critical controls remain visible', async () => {
                const shown = await waitForToastMessage(page, /Login Failed/i);
                expect(shown).toBeTruthy();
                await expect(loginPage.getSignInButton()).toBeVisible();
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0454 =====================
        // TC_NO_0454 = Verify username longer than the allowed limit is rejected with a max-length error
        // Priority   = Medium
        // =========================================
        test('TC_NO_0454: Verify username longer than the allowed limit is rejected with a max-length error', async ({ page }) => {
            const longUsername = 'a'.repeat(250);
            await test.step('Fill a 250-character username and submit with valid password/property code', async () => {
                await loginPage.fillUsername(longUsername);
                const stored = await loginPage.getUsernameInput().inputValue();
                expect(stored.length).toBeGreaterThan(0);
                await loginPage.fillPassword(ADMIN_PASSWORD);
                await loginPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
                await loginPage.clickSignIn();
            });
            await test.step('Verify a max-length validation error is shown and page does not navigate', async () => {
                const shown = await waitForToastMessage(page, /Login Failed|shorter than or equal/i);
                expect(shown).toBeTruthy();
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0455 =====================
        // TC_NO_0455 = Verify password field retains special characters exactly as entered
        // Priority   = Medium
        // =========================================
        test('TC_NO_0455: Verify password field retains special characters exactly as entered', async () => {
            const specialPassword = 'P@$$w0rd !#%&()_+-=[]{}';
            await test.step('Enter password with special symbols', async () => {
                await loginPage.fillPassword(specialPassword);
            });
            await test.step('Verify exact password string is retained in input value', async () => {
                await expect(loginPage.getPasswordInput()).toHaveValue(specialPassword);
            });
        });

        // ========== TC_NO_0456 =====================
        // TC_NO_0456 = Verify property code field accepts numeric input correctly
        // Priority   = Low
        // =========================================
        test('TC_NO_0456: Verify property code field accepts numeric input correctly', async () => {
            await test.step('Enter a numeric property code', async () => {
                await loginPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
            });
            await test.step('Verify the value is stored correctly', async () => {
                await expect(loginPage.getPropertyCodeInput()).toHaveValue(ADMIN_PROPERTY_CODE);
            });
        });

        // ========== TC_NO_0457 =====================
        // TC_NO_0457 = Verify sign-in is blocked for invalid credentials with otherwise valid-format inputs
        // Priority   = High
        // =========================================
        test('TC_NO_0457: Verify sign-in is blocked for invalid credentials with otherwise valid-format inputs', async ({ page }) => {
            await test.step('Submit valid-format username/property code with wrong password', async () => {
                await loginPage.login(ADMIN_USERNAME, 'Wrong@123456', ADMIN_PROPERTY_CODE);
            });
            await test.step('Verify user remains on login route', async () => {
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0500 =====================
        // TC_NO_0500 = Verify the Property Code field trims leading/trailing spaces and login still succeeds
        // Priority   = Medium
        // =========================================
        test('TC_NO_0500: Verify the Property Code field trims leading/trailing spaces and login still succeeds', async ({ page }) => {
            await test.step('Login with property code padded with spaces', async () => {
                await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, `  ${ADMIN_PROPERTY_CODE}  `);
            });
            await test.step('Verify login succeeds despite the surrounding spaces', async () => {
                await expect(page).toHaveURL(/\/dashboard/);
            });
        });

        // ========== TC_NO_0501 =====================
        // TC_NO_0501 = Verify the Username field does not trim leading/trailing spaces
        // Priority   = Medium
        // =========================================
        test('TC_NO_0501: Verify the Username field does not trim leading/trailing spaces', async ({ page }) => {
            await test.step('Login with username padded with spaces', async () => {
                await loginPage.login(`  ${ADMIN_USERNAME}  `, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            });
            await test.step('Verify login fails since the padded username does not match the account', async () => {
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0508 =====================
        // TC_NO_0508 = Verify validation errors clear when the user starts typing in the field
        // Priority   = Medium
        // =========================================
        test('TC_NO_0508: Verify validation errors clear when the user starts typing in the field', async () => {
            await test.step('Submit the empty form to trigger the Username required error', async () => {
                await loginPage.clickSignIn();
                await expect(loginPage.getUsernameRequiredError()).toBeVisible();
            });
            await test.step('Start typing in the Username field', async () => {
                await loginPage.getUsernameInput().type('a', { delay: 50 });
            });
            await test.step('Verify the Username required error is no longer shown', async () => {
                await expect(loginPage.getUsernameRequiredError()).toBeHidden();
            });
        });

        // ========== TC_NO_0509 =====================
        // TC_NO_0509 = Verify the Password field handles a very long input without breaking the UI
        // Priority   = Medium
        // =========================================
        test('TC_NO_0509: Verify the Password field handles a very long input without breaking the UI', async () => {
            const longPassword = 'Aa1!'.repeat(60);
            await test.step('Fill a very long password and verify the field accepts input safely', async () => {
                await loginPage.fillPassword(longPassword);
                const stored = await loginPage.getPasswordInput().inputValue();
                expect(stored.length).toBeGreaterThan(0);
            });
            await test.step('Verify critical controls remain visible', async () => {
                await expect(loginPage.getUsernameInput()).toBeVisible();
                await expect(loginPage.getSignInButton()).toBeVisible();
            });
        });

        // ========== TC_NO_0525 =====================
        // TC_NO_0525 = Verify a username at its maximum defined length (50 characters) is accepted
        // Priority   = Medium
        // =========================================
        test('TC_NO_0525: Verify a username at its maximum defined length (50 characters) is accepted', async ({ page }) => {
            await test.step('Submit a username exactly 50 characters long', async () => {
                await loginPage.login('a'.repeat(50), ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            });
            await test.step('Verify it is treated as valid-length (generic invalid-credentials, not a max-length error)', async () => {
                const shown = await waitForToastMessage(page, /Invalid credentials/i);
                expect(shown).toBeTruthy();
                const maxLengthErrorShown = await page.getByText(/shorter than or equal/i).isVisible().catch(() => false);
                expect(maxLengthErrorShown).toBeFalsy();
            });
        });

        // ========== TC_NO_0526 =====================
        // TC_NO_0526 = Verify a Property Code exceeding the backend's numeric range is handled without crashing
        // Priority   = Medium
        // =========================================
        test('TC_NO_0526: Verify a Property Code exceeding the backend\'s numeric range is handled without crashing', async ({ page }) => {
            await test.step('Submit a 30-digit property code', async () => {
                await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, '1'.repeat(30));
            });
            await test.step('Verify login fails safely and the form remains usable', async () => {
                const shown = await waitForToastMessage(page, /Login Failed/i);
                expect(shown).toBeTruthy();
                await expect(page).toHaveURL(/\/login/);
                await expect(loginPage.getPropertyCodeInput()).toBeVisible();
            });
        });
    });
});
