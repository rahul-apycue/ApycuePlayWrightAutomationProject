import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;

test.describe('Login Page', () => {

    let loginPage: LoginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await test.step('Navigate to Login page', async () => {
            await loginPage.goto();
        });
    });

    test.describe('Validation Tests', () => {

        // ========== TC_NO_0311 =====================
        // TC_NO_0311 = Verify email field is required before submission
        // Priority   = High
        // =========================================
        test('TC_NO_0311: Verify email field is required before submission', async ({ page }) => {
            await test.step('Keep email empty, enter password, and submit', async () => {
                await loginPage.fillPassword(TEST_PASSWORD);
                await loginPage.clickSignIn();
            });
            await test.step('Verify login does not succeed when email is missing', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login/);
                await expect(loginPage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0312 =====================
        // TC_NO_0312 = Verify password field is required before submission
        // Priority   = High
        // =========================================
        test('TC_NO_0312: Verify password field is required before submission', async ({ page }) => {
            await test.step('Enter email, keep password empty, and submit', async () => {
                await loginPage.fillEmail(TEST_EMAIL);
                await loginPage.clickSignIn();
            });
            await test.step('Verify login does not succeed when password is missing', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login/);
                await expect(loginPage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0313 =====================
        // TC_NO_0313 = Verify email format validation rejects malformed value
        // Priority   = High
        // =========================================
        test('TC_NO_0313: Verify email format validation rejects malformed value', async ({ page }) => {
            await test.step('Enter malformed email and submit', async () => {
                await loginPage.fillEmail('rahul.invalid-email');
                await loginPage.fillPassword(TEST_PASSWORD);
                await loginPage.clickSignIn();
            });
            await test.step('Verify email validity is false and page does not navigate', async () => {
                const emailValid = await loginPage.getEmailInput().evaluate((el: HTMLInputElement) => el.checkValidity());
                expect(emailValid).toBeFalsy();
                await expect(page).toHaveURL(/\/backoffice\/login/);
            });
        });

        // ========== TC_NO_0314 =====================
        // TC_NO_0314 = Verify email is normalized when user enters spaces around value
        // Priority   = Medium
        // =========================================
        test('TC_NO_0314: Verify email is normalized when user enters spaces around value', async ({ page }) => {
            await test.step('Enter spaced email and submit valid credentials', async () => {
                await loginPage.fillEmail(`  ${TEST_EMAIL}  `);
                await loginPage.fillPassword(TEST_PASSWORD);
                await loginPage.clickSignIn();
            });
            await test.step('Verify login succeeds after email normalization', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
        });

        // ========== TC_NO_0315 =====================
        // TC_NO_0315 = Verify very long email input is handled without UI break
        // Priority   = Medium
        // =========================================
        test('TC_NO_0315: Verify very long email input is handled without UI break', async ({ page }) => {
            const longEmail = `${'a'.repeat(220)}@example.com`;
            await test.step('Fill very long email and verify field accepts input safely', async () => {
                await loginPage.fillEmail(longEmail);
                const stored = await loginPage.getEmailInput().inputValue();
                expect(stored.length).toBeGreaterThan(0);
            });
            await test.step('Verify critical controls remain visible', async () => {
                await expect(loginPage.getPasswordInput()).toBeVisible();
                await expect(loginPage.getSignInButton()).toBeVisible();
                await expect(page).toHaveURL(/\/backoffice\/login/);
            });
        });

        // ========== TC_NO_0316 =====================
        // TC_NO_0316 = Verify password keeps special characters as entered
        // Priority   = Medium
        // =========================================
        test('TC_NO_0316: Verify password keeps special characters as entered', async () => {
            const specialPassword = 'P@$$w0rd !#%&()_+-=[]{}';
            await test.step('Enter password with special symbols', async () => {
                await loginPage.fillPassword(specialPassword);
            });
            await test.step('Verify exact password string is retained in input value', async () => {
                await expect(loginPage.getPasswordInput()).toHaveValue(specialPassword);
            });
        });

        // ========== TC_NO_0317 =====================
        // TC_NO_0317 = Verify sign-in is blocked for invalid credentials with valid email format
        // Priority   = High
        // =========================================
        test('TC_NO_0317: Verify sign-in is blocked for invalid credentials with valid email format', async ({ page }) => {
            await test.step('Submit valid-format email with wrong password', async () => {
                await loginPage.fillEmail(TEST_EMAIL);
                await loginPage.fillPassword('Wrong@123456');
                await loginPage.clickSignIn();
            });
            await test.step('Verify user remains on login route', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login/);
            });
        });
    });
});

