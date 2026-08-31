import { test, expect } from '../shared/fixtures';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { waitForToastMessage } from '../shared/hotel-test-utils';
import { CREDENTIALS } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { username: ADMIN_USERNAME, password: ADMIN_PASSWORD, propertyCode: ADMIN_PROPERTY_CODE } = CREDENTIALS.admin;
const { username: DEACTIVATED_USER_USERNAME, password: DEACTIVATED_USER_PASSWORD } = CREDENTIALS.deactivatedUser;
const { email: BACKOFFICE_EMAIL, password: BACKOFFICE_PASSWORD } = CREDENTIALS.backoffice;

test.describe('Hotel Login Page', () => {

test.beforeEach(async ({ loginPage }) => {
    await step('Navigate to Hotel Login page', async () => {
        await loginPage.goto();
    });
});

test.describe('Security Tests', () => {

    // ========== TC_NO_0434 =====================
    // TC_NO_0434 = Verify unauthenticated user is redirected to login when accessing /dashboard directly
    // Priority   = High
    // =========================================
    test('TC_NO_0434: Verify unauthenticated user is redirected to login when accessing /dashboard directly', async ({ loginPage, page }) => {
        await step('Open /dashboard directly without logging in', async () => {
            await page.goto('/dashboard');
        });
        await step('Verify user is redirected to login page', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0435 =====================
    // TC_NO_0435 = Verify user session is maintained after clicking browser back and forward buttons
    // Priority   = High
    // =========================================
    test('TC_NO_0435: Verify user session is maintained after clicking browser back and forward buttons', async ({ loginPage, page }) => {
        await step('Login with valid credentials', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
        });
        await step('Verify user is on dashboard', async () => {
            await expect(page).toHaveURL(/\/dashboard/);
        });
        await step('Click browser back button', async () => {
            await page.goBack();
        });
        await step('Click browser forward button', async () => {
            await page.goForward();
        });
        await step('Verify user is still authenticated on dashboard', async () => {
            await expect(page).toHaveURL(/\/dashboard/);
        });
    });

    // ========== TC_NO_0436 =====================
    // TC_NO_0436 = Verify login error message does not reveal which specific field was incorrect
    // Priority   = High
    // =========================================
    test('TC_NO_0436: Verify login error message does not reveal which specific field was incorrect', async ({ loginPage, page, context }) => {
        const capturedMessages: string[] = [];

        const captureMessage = async () => {
            const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
            await toast.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
            const text = await toast.textContent().catch(() => '');
            capturedMessages.push((text ?? '').trim());
        };

        await step('Attempt login with wrong password', async () => {
            await loginPage.login(ADMIN_USERNAME, 'WrongPassword@123', ADMIN_PROPERTY_CODE);
            await captureMessage();
        });

        await step('Attempt login with non-existent property code', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, '99999999');
            await captureMessage();
        });

        await step('Attempt login with non-existent username', async () => {
            await loginPage.goto();
            await loginPage.login('nonexistentuser12345', ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await captureMessage();
        });

        await step('Verify all three failure messages are identical (no field-specific leakage)', async () => {
            expect(capturedMessages.length).toBe(3);
            expect(capturedMessages[0]).toBe(capturedMessages[1]);
            expect(capturedMessages[1]).toBe(capturedMessages[2]);
        });
    });

    // ========== TC_NO_0437 =====================
    // TC_NO_0437 = Verify SQL injection strings in username field are handled safely
    // Priority   = High
    // =========================================
    test('TC_NO_0437: Verify SQL injection strings in username field are handled safely', async ({ loginPage, page }) => {
        await step('Enter SQL injection payload in username field and submit', async () => {
            await loginPage.login(`' OR '1'='1`, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
        });
        await step('Verify login fails safely and user stays on login page', async () => {
            const shown = await waitForToastMessage(page, /Login Failed|Invalid credentials/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0438 =====================
    // TC_NO_0438 = Verify XSS script strings in username field are handled safely without executing
    // Priority   = High
    // =========================================
    test('TC_NO_0438: Verify XSS script strings in username field are handled safely without executing', async ({ loginPage, page }) => {
        let dialogAppeared = false;
        page.on('dialog', async (dialog) => {
            dialogAppeared = true;
            await dialog.dismiss();
        });

        await step('Enter XSS payload in username field and submit', async () => {
            await loginPage.login('<script>alert(1)</script>', ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            // eslint-disable-next-line playwright/no-wait-for-timeout -- deliberate: proving a negative (dialog did not fire)
            await page.waitForTimeout(2000);
        });
        await step('Verify no JS alert dialog was triggered and page remains stable', async () => {
            expect(dialogAppeared).toBeFalsy();
            await expect(loginPage.signInButton).toBeVisible();
        });
    });

    // ========== TC_NO_0439 =====================
    // TC_NO_0439 = Verify password field masks input by default
    // Priority   = Medium
    // =========================================
    test('TC_NO_0439: Verify password field masks input by default', async ({ loginPage }) => {
        await step('Type a password value', async () => {
            await loginPage.fillPassword('SuperSecret123');
        });
        await step('Verify password input type is "password" (masked)', async () => {
            await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
        });
    });

    // ========== TC_NO_0498 =====================
    // TC_NO_0498 = Verify a Back Office user cannot log in via the Hotel Admin login page
    // Priority   = High
    // =========================================
    test('TC_NO_0498: Verify a Back Office user cannot log in via the Hotel Admin login page', async ({ loginPage, page }) => {
        await step('Submit Back Office admin email/password on the Hotel Login page', async () => {
            await loginPage.login(BACKOFFICE_EMAIL, BACKOFFICE_PASSWORD, ADMIN_PROPERTY_CODE);
        });
        await step('Verify login fails and user stays on the hotel login page', async () => {
            const shown = await waitForToastMessage(page, /Login Failed|Invalid credentials/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0499 =====================
    // TC_NO_0499 = Verify XSS script strings in the Property Code field are handled safely
    // Priority   = High
    // =========================================
    test('TC_NO_0499: Verify XSS script strings in the Property Code field are handled safely', async ({ loginPage, page }) => {
        let dialogAppeared = false;
        page.on('dialog', async (dialog) => {
            dialogAppeared = true;
            await dialog.dismiss();
        });

        await step('Enter XSS payload in property code field and submit', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, '<script>alert(1)</script>');
            // eslint-disable-next-line playwright/no-wait-for-timeout -- deliberate: proving a negative (dialog did not fire)
            await page.waitForTimeout(2000);
        });
        await step('Verify no JS alert dialog was triggered and page remains stable', async () => {
            expect(dialogAppeared).toBeFalsy();
            await expect(page).toHaveURL(/\/login/);
            await expect(loginPage.signInButton).toBeVisible();
        });
    });

    // ========== TC_NO_0502 =====================
    // TC_NO_0502 = Verify a user's session is destroyed on logout
    // Priority   = High
    // =========================================
    test('TC_NO_0502: Verify a user\'s session is destroyed on logout', async ({ page, context, loginPage }) => {
        const dashboard = new HotelDashboardPage(page);

        await step('Login with valid active admin credentials', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
        });
        await step('Log out via the account menu', async () => {
            await dashboard.logout();
        });
        await step('Verify user is redirected to login and auth cookies are cleared', async () => {
            await expect(page).toHaveURL(/\/login/);
            const cookies = await context.cookies();
            const authCookies = cookies.filter((c) => c.name === 'hotelToken' || c.name === 'hotelRefreshToken');
            expect(authCookies.length).toBe(0);
        });
        await step('Verify direct navigation to /dashboard is blocked after logout', async () => {
            await page.goto('/dashboard');
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0503 =====================
    // TC_NO_0503 = Verify a user cannot log in using a different hotel's property code
    // Priority   = High
    // =========================================
    test('TC_NO_0503: Verify a user cannot log in using a different hotel\'s property code', async ({ page, loginPage }) => {
        await step('Login with a deactivated-user account\'s credentials against an unrelated active property code', async () => {
            await loginPage.login(DEACTIVATED_USER_USERNAME, DEACTIVATED_USER_PASSWORD, ADMIN_PROPERTY_CODE);
        });
        await step('Verify login fails and user stays on login page', async () => {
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
    test('TC_NO_0504: Verify repeated failed login attempts do not change behavior within a reasonable number of tries', async ({ loginPage, page }) => {
        const messages: string[] = [];

        await step('Attempt login with invalid credentials multiple times in a row', async () => {
            for (let i = 0; i < 8; i++) {
                await loginPage.login('lockout_probe_fake_user_xyz', 'WrongPass123!', ADMIN_PROPERTY_CODE);
                const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
                await toast.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
                messages.push(((await toast.textContent().catch(() => '')) ?? '').trim());
                await loginPage.goto();
            }
        });
        await step('Verify the error message stays consistent (no lockout indicator introduced) and Sign In remains usable', async () => {
            expect(messages.every((m) => m === messages[0])).toBeTruthy();
            await expect(loginPage.signInButton).toBeEnabled();
        });
    });

    // ========== TC_NO_0523 =====================
    // TC_NO_0523 = Verify whether the system enforces a limit on concurrent sessions for a single user
    // Priority   = Medium
    // =========================================
    // NOTE: as of this writing, logging in with the same account from a second, independent browser
    // context does NOT invalidate the first session (confirmed live: session 1 remains on /dashboard
    // after session 2 logs in and session 1 is reloaded). This documents that current behavior.
    test('TC_NO_0523: Verify whether the system enforces a limit on concurrent sessions for a single user', async ({ loginPage, page, browser }) => {
        await step('Login as session 1', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
        });

        const context2 = await browser.newContext();
        const page2 = await context2.newPage();
        const loginPage2 = new HotelLoginPage(page2);

        await step('Login as session 2 with the same credentials in an independent context', async () => {
            await loginPage2.goto();
            await loginPage2.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page2).toHaveURL(/\/dashboard/);
        });

        await step('Verify session 1 remains valid after session 2 logs in', async () => {
            await page.reload();
            await expect(page).toHaveURL(/\/dashboard/);
        });

        await context2.close();
    });

    // ========== TC_NO_0524 =====================
    // TC_NO_0524 = Verify an oversized Property Code is handled without crashing the page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0524: Verify an oversized Property Code is handled without crashing the page', async ({ loginPage, page }) => {
        await step('Submit a 30-digit property code with valid username and password', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, '1'.repeat(30));
        });
        await step('Verify login fails safely and critical controls remain visible', async () => {
            const shown = await waitForToastMessage(page, /Login Failed/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/login/);
            await expect(loginPage.signInButton).toBeVisible();
        });
    });
});

});
