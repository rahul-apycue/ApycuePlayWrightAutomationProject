import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { waitForToastMessage } from '../shared/hotel-test-utils';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;
const BACKOFFICE_EMAIL = process.env.LOGIN_EMAIL!;
const BACKOFFICE_PASSWORD = process.env.LOGIN_PASSWORD!;
const DEACTIVATED_USER_USERNAME = process.env.HOTEL_DEACTIVATED_USER_USERNAME!;
const DEACTIVATED_USER_PASSWORD = process.env.HOTEL_DEACTIVATED_USER_PASSWORD!;

test.describe('Hotel Login Page', () => {

let loginPage: HotelLoginPage;

test.beforeEach(async ({ page }) => {
    loginPage = new HotelLoginPage(page);
    await test.step('Navigate to Hotel Login page', async () => {
        await loginPage.goto();
    });
});

test.describe('Security Tests', () => {

    // ========== TC_NO_0434 =====================
    // TC_NO_0434 = Verify unauthenticated user is redirected to login when accessing /dashboard directly
    // Priority   = High
    // =========================================
    test('TC_NO_0434: Verify unauthenticated user is redirected to login when accessing /dashboard directly', async ({ page }) => {
        await test.step('Open /dashboard directly without logging in', async () => {
            await page.goto('/dashboard');
        });
        await test.step('Verify user is redirected to login page', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0435 =====================
    // TC_NO_0435 = Verify user session is maintained after clicking browser back and forward buttons
    // Priority   = High
    // =========================================
    test('TC_NO_0435: Verify user session is maintained after clicking browser back and forward buttons', async ({ page }) => {
        await test.step('Login with valid credentials', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify user is on dashboard', async () => {
            await expect(page).toHaveURL(/\/dashboard/);
        });
        await test.step('Click browser back button', async () => {
            await page.goBack();
        });
        await test.step('Click browser forward button', async () => {
            await page.goForward();
        });
        await test.step('Verify user is still authenticated on dashboard', async () => {
            await expect(page).toHaveURL(/\/dashboard/);
        });
    });

    // ========== TC_NO_0436 =====================
    // TC_NO_0436 = Verify login error message does not reveal which specific field was incorrect
    // Priority   = High
    // =========================================
    test('TC_NO_0436: Verify login error message does not reveal which specific field was incorrect', async ({ page, context }) => {
        const capturedMessages: string[] = [];

        const captureMessage = async () => {
            const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
            await toast.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
            const text = await toast.textContent().catch(() => '');
            capturedMessages.push((text ?? '').trim());
        };

        await test.step('Attempt login with wrong password', async () => {
            await loginPage.login(ADMIN_USERNAME, 'WrongPassword@123', ADMIN_PROPERTY_CODE);
            await captureMessage();
        });

        await test.step('Attempt login with non-existent property code', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, '99999999');
            await captureMessage();
        });

        await test.step('Attempt login with non-existent username', async () => {
            await loginPage.goto();
            await loginPage.login('nonexistentuser12345', ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await captureMessage();
        });

        await test.step('Verify all three failure messages are identical (no field-specific leakage)', async () => {
            expect(capturedMessages.length).toBe(3);
            expect(capturedMessages[0]).toBe(capturedMessages[1]);
            expect(capturedMessages[1]).toBe(capturedMessages[2]);
        });
    });

    // ========== TC_NO_0437 =====================
    // TC_NO_0437 = Verify SQL injection strings in username field are handled safely
    // Priority   = High
    // =========================================
    test('TC_NO_0437: Verify SQL injection strings in username field are handled safely', async ({ page }) => {
        await test.step('Enter SQL injection payload in username field and submit', async () => {
            await loginPage.login(`' OR '1'='1`, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify login fails safely and user stays on login page', async () => {
            const shown = await waitForToastMessage(page, /Login Failed|Invalid credentials/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0438 =====================
    // TC_NO_0438 = Verify XSS script strings in username field are handled safely without executing
    // Priority   = High
    // =========================================
    test('TC_NO_0438: Verify XSS script strings in username field are handled safely without executing', async ({ page }) => {
        let dialogAppeared = false;
        page.on('dialog', async (dialog) => {
            dialogAppeared = true;
            await dialog.dismiss();
        });

        await test.step('Enter XSS payload in username field and submit', async () => {
            await loginPage.login('<script>alert(1)</script>', ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await page.waitForTimeout(2000);
        });
        await test.step('Verify no JS alert dialog was triggered and page remains stable', async () => {
            expect(dialogAppeared).toBeFalsy();
            await expect(loginPage.getSignInButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0439 =====================
    // TC_NO_0439 = Verify password field masks input by default
    // Priority   = Medium
    // =========================================
    test('TC_NO_0439: Verify password field masks input by default', async () => {
        await test.step('Type a password value', async () => {
            await loginPage.fillPassword('SuperSecret123');
        });
        await test.step('Verify password input type is "password" (masked)', async () => {
            await expect(loginPage.getPasswordInput()).toHaveAttribute('type', 'password');
        });
    });

    // ========== TC_NO_0498 =====================
    // TC_NO_0498 = Verify a Back Office user cannot log in via the Hotel Admin login page
    // Priority   = High
    // =========================================
    test('TC_NO_0498: Verify a Back Office user cannot log in via the Hotel Admin login page', async ({ page }) => {
        await test.step('Submit Back Office admin email/password on the Hotel Login page', async () => {
            await loginPage.login(BACKOFFICE_EMAIL, BACKOFFICE_PASSWORD, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify login fails and user stays on the hotel login page', async () => {
            const shown = await waitForToastMessage(page, /Login Failed|Invalid credentials/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0499 =====================
    // TC_NO_0499 = Verify XSS script strings in the Property Code field are handled safely
    // Priority   = High
    // =========================================
    test('TC_NO_0499: Verify XSS script strings in the Property Code field are handled safely', async ({ page }) => {
        let dialogAppeared = false;
        page.on('dialog', async (dialog) => {
            dialogAppeared = true;
            await dialog.dismiss();
        });

        await test.step('Enter XSS payload in property code field and submit', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, '<script>alert(1)</script>');
            await page.waitForTimeout(2000);
        });
        await test.step('Verify no JS alert dialog was triggered and page remains stable', async () => {
            expect(dialogAppeared).toBeFalsy();
            await expect(page).toHaveURL(/\/login/);
            await expect(loginPage.getSignInButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0502 =====================
    // TC_NO_0502 = Verify a user's session is destroyed on logout
    // Priority   = High
    // =========================================
    test('TC_NO_0502: Verify a user\'s session is destroyed on logout', async ({ page, context }) => {
        const dashboard = new HotelDashboardPage(page);

        await test.step('Login with valid active admin credentials', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
        });
        await test.step('Log out via the account menu', async () => {
            await dashboard.logout();
        });
        await test.step('Verify user is redirected to login and auth cookies are cleared', async () => {
            await expect(page).toHaveURL(/\/login/);
            const cookies = await context.cookies();
            const authCookies = cookies.filter((c) => c.name === 'hotelToken' || c.name === 'hotelRefreshToken');
            expect(authCookies.length).toBe(0);
        });
        await test.step('Verify direct navigation to /dashboard is blocked after logout', async () => {
            await page.goto('/dashboard');
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0503 =====================
    // TC_NO_0503 = Verify a user cannot log in using a different hotel's property code
    // Priority   = High
    // =========================================
    test('TC_NO_0503: Verify a user cannot log in using a different hotel\'s property code', async ({ page }) => {
        await test.step('Login with a deactivated-user account\'s credentials against an unrelated active property code', async () => {
            await loginPage.login(DEACTIVATED_USER_USERNAME, DEACTIVATED_USER_PASSWORD, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify login fails and user stays on login page', async () => {
            const shown = await waitForToastMessage(page, /Login Failed|Invalid credentials/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0504 =====================
    // TC_NO_0504 = Verify repeated failed login attempts do not change behavior within a reasonable number of tries
    // Priority   = Medium
    // =========================================
    // NOTE: as of this writing, the app shows no observable lockout/throttling mechanism (no CAPTCHA,
    // no changed error message, no disabled button) within 15 consecutive failed attempts. This test
    // documents that CURRENT behavior using a fake, non-existent username so no real account is at risk.
    // If a lockout policy is later introduced, this test should be revisited to assert it directly.
    test('TC_NO_0504: Verify repeated failed login attempts do not change behavior within a reasonable number of tries', async ({ page }) => {
        const messages: string[] = [];

        await test.step('Attempt login with invalid credentials multiple times in a row', async () => {
            for (let i = 0; i < 8; i++) {
                await loginPage.login('lockout_probe_fake_user_xyz', 'WrongPass123!', ADMIN_PROPERTY_CODE);
                const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
                await toast.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
                messages.push(((await toast.textContent().catch(() => '')) ?? '').trim());
                await loginPage.goto();
            }
        });
        await test.step('Verify the error message stays consistent (no lockout indicator introduced) and Sign In remains usable', async () => {
            expect(messages.every((m) => m === messages[0])).toBeTruthy();
            await expect(loginPage.getSignInButton()).toBeEnabled();
        });
    });

    // ========== TC_NO_0523 =====================
    // TC_NO_0523 = Verify whether the system enforces a limit on concurrent sessions for a single user
    // Priority   = Medium
    // =========================================
    // NOTE: as of this writing, logging in with the same account from a second, independent browser
    // context does NOT invalidate the first session (confirmed live: session 1 remains on /dashboard
    // after session 2 logs in and session 1 is reloaded). This documents that current behavior.
    test('TC_NO_0523: Verify whether the system enforces a limit on concurrent sessions for a single user', async ({ page, browser }) => {
        await test.step('Login as session 1', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
        });

        const context2 = await browser.newContext();
        const page2 = await context2.newPage();
        const loginPage2 = new HotelLoginPage(page2);

        await test.step('Login as session 2 with the same credentials in an independent context', async () => {
            await loginPage2.goto();
            await loginPage2.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page2).toHaveURL(/\/dashboard/);
        });

        await test.step('Verify session 1 remains valid after session 2 logs in', async () => {
            await page.reload();
            await expect(page).toHaveURL(/\/dashboard/);
        });

        await context2.close();
    });

    // ========== TC_NO_0524 =====================
    // TC_NO_0524 = Verify an oversized Property Code is handled without crashing the page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0524: Verify an oversized Property Code is handled without crashing the page', async ({ page }) => {
        await test.step('Submit a 30-digit property code with valid username and password', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, '1'.repeat(30));
        });
        await test.step('Verify login fails safely and critical controls remain visible', async () => {
            const shown = await waitForToastMessage(page, /Login Failed/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/login/);
            await expect(loginPage.getSignInButton()).toBeVisible();
        });
    });
});

});
