import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;

test.describe('Login Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    await test.step('Navigate to Login page', async () => {
        await loginPage.goto();
    });
});

test.describe('Security Tests', () => {

    // ========== TC_NO_0015 =====================
    // TC_NO_0015 = Verify that user is redirected to login page when accessing login-choice URL directly without session
    // Priority   = High
    // =========================================
    test('TC_NO_0015: Verify that user is redirected to login page when accessing login-choice URL directly without session', async ({ page }) => {
        await test.step('Open login-choice page directly without logging in', async () => {
            await page.goto('/backoffice/login-choice');
        });
        await test.step('Verify user is redirected to login page', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0016 =====================
    // TC_NO_0016 = Verify that user session is maintained after clicking browser back and forward buttons
    // Priority   = High
    // =========================================
    test('TC_NO_0016: Verify that user session is maintained after clicking browser back and forward buttons', async ({ page }) => {
        await test.step('Login with valid credentials', async () => {
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        });
        await test.step('Verify user is on login-choice page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Click browser back button', async () => {
            await page.goBack();
        });
        await test.step('Click browser forward button', async () => {
            await page.goForward();
        });
        await test.step('Verify user is still on login-choice page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0613 =====================
    // TC_NO_0613 = Verify SQL injection strings in the email field are handled safely
    // Priority   = High
    // Confirmed live 2026-07-24: a `' OR '1'='1` payload is rejected client-side (the field is
    // typed as an email input) before any backend round trip — no toast fires, but the page
    // stays on /login with the form intact, i.e. it fails safely with no injection bypass.
    // Mirrors Hotel Login TC_NO_0437.
    // =========================================
    test('TC_NO_0613: Verify SQL injection strings in the email field are handled safely', async ({ page }) => {
        await test.step('Enter a SQL injection payload in the email field and submit', async () => {
            await loginPage.login(`' OR '1'='1`, TEST_PASSWORD);
        });
        await test.step('Verify login fails safely and the user stays on the login page', async () => {
            await page.waitForTimeout(2000);
            await expect(page).toHaveURL(/\/login/);
            await expect(loginPage.getSignInButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0614 =====================
    // TC_NO_0614 = Verify XSS script strings in the email field are handled safely without executing
    // Priority   = High
    // Mirrors Hotel Login TC_NO_0438.
    // =========================================
    test('TC_NO_0614: Verify XSS script strings in the email field are handled safely without executing', async ({ page }) => {
        let dialogAppeared = false;
        page.on('dialog', async (dialog) => {
            dialogAppeared = true;
            await dialog.dismiss();
        });

        await test.step('Enter an XSS payload in the email field and submit', async () => {
            await loginPage.login('<script>alert(1)</script>', TEST_PASSWORD);
            await page.waitForTimeout(2000);
        });
        await test.step('Verify no JS alert dialog was triggered and the page remains stable', async () => {
            expect(dialogAppeared).toBeFalsy();
            await expect(loginPage.getSignInButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0615 =====================
    // TC_NO_0615 = Verify login error message does not reveal which specific field was incorrect
    // Priority   = High
    // Confirmed live 2026-07-24: both a wrong password and a non-existent email produce the
    // identical toast "Login Failed / Invalid credentials". Mirrors Hotel Login TC_NO_0436.
    // =========================================
    test('TC_NO_0615: Verify login error message does not reveal which specific field was incorrect', async ({ page }) => {
        const capturedMessages: string[] = [];

        const captureMessage = async () => {
            const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
            await toast.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
            const text = await toast.textContent().catch(() => '');
            capturedMessages.push((text ?? '').trim());
        };

        await test.step('Attempt login with a wrong password', async () => {
            await loginPage.login(TEST_EMAIL, 'WrongPassword@123');
            await captureMessage();
        });

        await test.step('Attempt login with a non-existent email', async () => {
            await loginPage.goto();
            await loginPage.login('nonexistent.user.xyz@invalid.com', TEST_PASSWORD);
            await captureMessage();
        });

        await test.step('Verify both attempts produced the identical, field-agnostic error message', async () => {
            expect(capturedMessages[0]).toBeTruthy();
            expect(capturedMessages[0]).toBe(capturedMessages[1]);
        });
    });

    // ========== TC_NO_0616 =====================
    // TC_NO_0616 = Verify password field masks input by default
    // Priority   = Medium
    // Mirrors Hotel Login TC_NO_0439.
    // =========================================
    test('TC_NO_0616: Verify password field masks input by default', async () => {
        await test.step('Type a password value', async () => {
            await loginPage.fillPassword('SuperSecret123');
        });
        await test.step('Verify password input type is "password" (masked)', async () => {
            await expect(loginPage.getPasswordInput()).toHaveAttribute('type', 'password');
        });
    });

    // ========== TC_NO_0617 =====================
    // TC_NO_0617 = Verify repeated failed login attempts do not change behavior within a
    // reasonable number of tries
    // Priority   = Medium
    // NOTE: as of this writing, the app shows no observable lockout/throttling mechanism (no
    // CAPTCHA, no changed error message, no disabled button) within 8 consecutive failed
    // attempts. This documents current behavior using a fake, non-existent email so no real
    // account is at risk. Mirrors Hotel Login TC_NO_0504.
    // =========================================
    test('TC_NO_0617: Verify repeated failed login attempts do not change behavior within a reasonable number of tries', async ({ page }) => {
        const messages: string[] = [];

        await test.step('Attempt login with invalid credentials multiple times in a row', async () => {
            for (let i = 0; i < 8; i++) {
                await loginPage.login('lockout_probe_fake_user_xyz@invalid.com', 'WrongPass123!');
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
});

});

