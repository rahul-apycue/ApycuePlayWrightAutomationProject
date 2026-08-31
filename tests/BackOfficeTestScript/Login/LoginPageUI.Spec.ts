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

test.describe('UI Tests', () => {

    // ========== TC_NO_0001 =====================
    // TC_NO_0001 = Verify that all login page elements are displayed correctly
    // Priority   = Medium
    // =========================================
    test('TC_NO_0001: Verify that all login page elements are displayed correctly', async ({ loginPage, page }) => {
        await step('Verify Apycue logo is visible', async () => {
            await expect(loginPage.logo).toBeVisible();
        });
        await step('Verify Backoffice Login heading is visible', async () => {
            await expect(loginPage.pageHeading).toBeVisible();
        });
        await step('Verify subtext "Sign in to access your account" is visible', async () => {
            await expect(loginPage.pageSubtext).toBeVisible();
        });
        await step('Verify email input field is visible', async () => {
            await expect(loginPage.emailInput).toBeVisible();
        });
        await step('Verify password input field is visible', async () => {
            await expect(loginPage.passwordInput).toBeVisible();
        });
        await step('Verify Sign In button is visible and enabled', async () => {
            await expect(loginPage.signInButton).toBeVisible();
            await expect(loginPage.signInButton).toBeEnabled();
        });
        await step('Verify browser tab title contains "apycue"', async () => {
            await expect(page).toHaveTitle(/apycue/i);
        });
    });

    // ========== TC_NO_0002 =====================
    // TC_NO_0002 = Verify that email and password fields have correct placeholder text and input types
    // Priority   = Medium
    // =========================================
    test('TC_NO_0002: Verify that email and password fields have correct placeholder text and input types', async ({ loginPage }) => {
        await step('Verify email placeholder is "Enter your email"', async () => {
            await expect(loginPage.emailInput).toHaveAttribute('placeholder', 'Enter your email');
        });
        await step('Verify password placeholder is "Enter your password"', async () => {
            await expect(loginPage.passwordInput).toHaveAttribute('placeholder', 'Enter your password');
        });
        await step('Verify email input type is "email"', async () => {
            await expect(loginPage.emailInput).toHaveAttribute('type', 'email');
        });
    });

    // ========== TC_NO_0220 =====================
    // TC_NO_0220 = Verify label text and icons are displayed correctly on login form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0220: Verify label text and icons are displayed correctly on login form', async ({ loginPage }) => {
        await step('Verify Email and Password labels are visible with correct text', async () => {
            await expect(loginPage.emailLabel).toBeVisible();
            await expect(loginPage.emailLabel).toHaveText('Email');
            await expect(loginPage.passwordLabel).toBeVisible();
            await expect(loginPage.passwordLabel).toHaveText('Password');
        });
        await step('Verify mail, lock, and visibility icons are visible', async () => {
            await expect(loginPage.emailIcon).toBeVisible();
            await expect(loginPage.lockIcon).toBeVisible();
            await expect(loginPage.visibilityIcon).toBeVisible();
        });
    });

    // ========== TC_NO_0221 =====================
    // TC_NO_0221 = Verify login page background and card styling alignment
    // Priority   = Medium
    // =========================================
    test('TC_NO_0221: Verify login page background and card styling alignment', async ({ loginPage, page }) => {
        await step('Verify gradient background container and login card are visible', async () => {
            await expect(loginPage.pageGradient).toBeVisible();
            await expect(loginPage.loginCard).toBeVisible();
        });
        await step('Verify gradient background is applied and card has rounded style', async () => {
            const gradientBg = await loginPage.pageGradient.evaluate(el => getComputedStyle(el).backgroundImage);
            const cardRadius = await loginPage.loginCard.evaluate(el => getComputedStyle(el).borderRadius);
            expect(gradientBg).not.toBe('none');
            expect(parseFloat(cardRadius)).toBeGreaterThan(0);
        });
        await step('Verify login card is horizontally centered on viewport', async () => {
            const box = await loginPage.loginCard.boundingBox();
            const viewport = page.viewportSize();
            // Fail with a clear message rather than silently skipping the centering check below —
            // the previous `if (box && viewport)` meant a null box/viewport made this test pass
            // without ever checking centering.
            if (!box || !viewport) {
                throw new Error('Could not measure the login card or viewport — boundingBox()/viewportSize() returned null.');
            }
            const cardCenter = box.x + box.width / 2;
            const viewportCenter = viewport.width / 2;
            expect(Math.abs(cardCenter - viewportCenter)).toBeLessThan(100);
        });
    });

    // ========== TC_NO_0003 =====================
    // TC_NO_0003 = Verify that all login-choice page elements are displayed after successful login
    // Priority   = Medium
    // =========================================
    test('TC_NO_0003: Verify that all login-choice page elements are displayed after successful login', async ({ loginPage, loginChoicePage }) => {
        await step('Login with valid credentials', async () => {
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        });
        await step('Verify "Login Successful" toast appears', async () => {
            await expect(loginChoicePage.successToast).toBeVisible();
        });
        await step('Verify "Welcome back!" message appears', async () => {
            await expect(loginChoicePage.welcomeMessage).toBeVisible();
        });
        await step('Verify "Select Login Type" heading is visible', async () => {
            await expect(loginChoicePage.pageHeading).toBeVisible();
        });
        await step('Verify "Choose where you want to login" subtext is visible', async () => {
            await expect(loginChoicePage.pageSubtext).toBeVisible();
        });
        await step('Verify "Hotel Login" button is visible', async () => {
            await expect(loginChoicePage.hotelLoginButton).toBeVisible();
        });
        await step('Verify "Back Office Login" button is visible', async () => {
            await expect(loginChoicePage.backOfficeButton).toBeVisible();
        });
        await step('Verify "Logout" button is visible', async () => {
            await expect(loginChoicePage.logoutButton).toBeVisible();
        });
    });

    // ========== TC_NO_0004 =====================
    // TC_NO_0004 = Verify that the login page loads with the correct URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0004: Verify that the login page loads with the correct URL', async ({ page }) => {
        await step('Verify URL contains /backoffice/login', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });
});

});

