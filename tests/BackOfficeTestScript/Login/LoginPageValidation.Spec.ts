import { test, expect } from '../shared/fixtures';
import { CREDENTIALS } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { email: TEST_EMAIL, password: TEST_PASSWORD } = CREDENTIALS.admin;

test.describe('Login Page', () => {

    test.beforeEach(async ({ loginPage }) => {
        await step('Navigate to Login page', async () => {
            await loginPage.goto();
        });
    });

    test.describe('Validation Tests', () => {

        // ========== TC_NO_0311 =====================
        // TC_NO_0311 = Verify email field is required before submission
        // Priority   = High
        // =========================================
        test('TC_NO_0311: Verify email field is required before submission', async ({ loginPage, page }) => {
            await step('Keep email empty, enter password, and submit', async () => {
                await loginPage.fillPassword(TEST_PASSWORD);
                await loginPage.clickSignIn();
            });
            await step('Verify login does not succeed when email is missing', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login/);
                await expect(loginPage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0312 =====================
        // TC_NO_0312 = Verify password field is required before submission
        // Priority   = High
        // =========================================
        test('TC_NO_0312: Verify password field is required before submission', async ({ loginPage, page }) => {
            await step('Enter email, keep password empty, and submit', async () => {
                await loginPage.fillEmail(TEST_EMAIL);
                await loginPage.clickSignIn();
            });
            await step('Verify login does not succeed when password is missing', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login/);
                await expect(loginPage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0313 =====================
        // TC_NO_0313 = Verify email format validation rejects malformed value
        // Priority   = High
        // =========================================
        test('TC_NO_0313: Verify email format validation rejects malformed value', async ({ loginPage, page }) => {
            await step('Enter malformed email and submit', async () => {
                await loginPage.fillEmail('rahul.invalid-email');
                await loginPage.fillPassword(TEST_PASSWORD);
                await loginPage.clickSignIn();
            });
            await step('Verify email validity is false and page does not navigate', async () => {
                const emailValid = await loginPage.getEmailInput().evaluate((el: HTMLInputElement) => el.checkValidity());
                expect(emailValid).toBeFalsy();
                await expect(page).toHaveURL(/\/backoffice\/login/);
            });
        });

        // ========== TC_NO_0314 =====================
        // TC_NO_0314 = Verify email is normalized when user enters spaces around value
        // Priority   = Medium
        // =========================================
        test('TC_NO_0314: Verify email is normalized when user enters spaces around value', async ({ loginPage, page }) => {
            await step('Enter spaced email and submit valid credentials', async () => {
                await loginPage.fillEmail(`  ${TEST_EMAIL}  `);
                await loginPage.fillPassword(TEST_PASSWORD);
                await loginPage.clickSignIn();
            });
            await step('Verify login succeeds after email normalization', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
        });

        // ========== TC_NO_0315 =====================
        // TC_NO_0315 = Verify very long email input is handled without UI break
        // Priority   = Medium
        // =========================================
        test('TC_NO_0315: Verify very long email input is handled without UI break', async ({ loginPage, page }) => {
            const longEmail = `${'a'.repeat(220)}@example.com`;
            await step('Fill very long email and verify field accepts input safely', async () => {
                await loginPage.fillEmail(longEmail);
                const stored = await loginPage.getEmailInput().inputValue();
                expect(stored.length).toBeGreaterThan(0);
            });
            await step('Verify critical controls remain visible', async () => {
                await expect(loginPage.getPasswordInput()).toBeVisible();
                await expect(loginPage.getSignInButton()).toBeVisible();
                await expect(page).toHaveURL(/\/backoffice\/login/);
            });
        });

        // ========== TC_NO_0316 =====================
        // TC_NO_0316 = Verify password keeps special characters as entered
        // Priority   = Medium
        // =========================================
        test('TC_NO_0316: Verify password keeps special characters as entered', async ({ loginPage }) => {
            const specialPassword = 'P@$$w0rd !#%&()_+-=[]{}';
            await step('Enter password with special symbols', async () => {
                await loginPage.fillPassword(specialPassword);
            });
            await step('Verify exact password string is retained in input value', async () => {
                await expect(loginPage.getPasswordInput()).toHaveValue(specialPassword);
            });
        });

        // ========== TC_NO_0317 =====================
        // TC_NO_0317 = Verify sign-in is blocked for invalid credentials with valid email format
        // Priority   = High
        // =========================================
        test('TC_NO_0317: Verify sign-in is blocked for invalid credentials with valid email format', async ({ loginPage, page }) => {
            await step('Submit valid-format email with wrong password', async () => {
                await loginPage.fillEmail(TEST_EMAIL);
                await loginPage.fillPassword('Wrong@123456');
                await loginPage.clickSignIn();
            });
            await step('Verify user remains on login route', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login/);
            });
        });
    });
});

