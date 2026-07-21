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

test.describe('UI Tests', () => {

    // ========== TC_NO_0001 =====================
    // TC_NO_0001 = Verify that all login page elements are displayed correctly
    // Priority   = Medium
    // =========================================
    test('TC_NO_0001: Verify that all login page elements are displayed correctly', async ({ page }) => {
        await test.step('Verify Apycue logo is visible', async () => {
            await expect(loginPage.getLogo()).toBeVisible();
        });
        await test.step('Verify Backoffice Login heading is visible', async () => {
            await expect(loginPage.getPageHeading()).toBeVisible();
        });
        await test.step('Verify subtext "Sign in to access your account" is visible', async () => {
            await expect(loginPage.getPageSubtext()).toBeVisible();
        });
        await test.step('Verify email input field is visible', async () => {
            await expect(loginPage.getEmailInput()).toBeVisible();
        });
        await test.step('Verify password input field is visible', async () => {
            await expect(loginPage.getPasswordInput()).toBeVisible();
        });
        await test.step('Verify Sign In button is visible and enabled', async () => {
            await expect(loginPage.getSignInButton()).toBeVisible();
            await expect(loginPage.getSignInButton()).toBeEnabled();
        });
        await test.step('Verify browser tab title contains "apycue"', async () => {
            await expect(page).toHaveTitle(/apycue/i);
        });
    });

    // ========== TC_NO_0002 =====================
    // TC_NO_0002 = Verify that email and password fields have correct placeholder text and input types
    // Priority   = Medium
    // =========================================
    test('TC_NO_0002: Verify that email and password fields have correct placeholder text and input types', async () => {
        await test.step('Verify email placeholder is "Enter your email"', async () => {
            await expect(loginPage.getEmailInput()).toHaveAttribute('placeholder', 'Enter your email');
        });
        await test.step('Verify password placeholder is "Enter your password"', async () => {
            await expect(loginPage.getPasswordInput()).toHaveAttribute('placeholder', 'Enter your password');
        });
        await test.step('Verify email input type is "email"', async () => {
            await expect(loginPage.getEmailInput()).toHaveAttribute('type', 'email');
        });
    });

    // ========== TC_NO_0220 =====================
    // TC_NO_0220 = Verify label text and icons are displayed correctly on login form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0220: Verify label text and icons are displayed correctly on login form', async () => {
        await test.step('Verify Email and Password labels are visible with correct text', async () => {
            await expect(loginPage.getEmailLabel()).toBeVisible();
            await expect(loginPage.getEmailLabel()).toHaveText('Email');
            await expect(loginPage.getPasswordLabel()).toBeVisible();
            await expect(loginPage.getPasswordLabel()).toHaveText('Password');
        });
        await test.step('Verify mail, lock, and visibility icons are visible', async () => {
            await expect(loginPage.getEmailIcon()).toBeVisible();
            await expect(loginPage.getLockIcon()).toBeVisible();
            await expect(loginPage.getVisibilityIcon()).toBeVisible();
        });
    });

    // ========== TC_NO_0221 =====================
    // TC_NO_0221 = Verify login page background and card styling alignment
    // Priority   = Medium
    // =========================================
    test('TC_NO_0221: Verify login page background and card styling alignment', async ({ page }) => {
        await test.step('Verify gradient background container and login card are visible', async () => {
            await expect(loginPage.getPageGradient()).toBeVisible();
            await expect(loginPage.getLoginCard()).toBeVisible();
        });
        await test.step('Verify gradient background is applied and card has rounded style', async () => {
            const gradientBg = await loginPage.getPageGradient().evaluate(el => getComputedStyle(el).backgroundImage);
            const cardRadius = await loginPage.getLoginCard().evaluate(el => getComputedStyle(el).borderRadius);
            expect(gradientBg).not.toBe('none');
            expect(parseFloat(cardRadius)).toBeGreaterThan(0);
        });
        await test.step('Verify login card is horizontally centered on viewport', async () => {
            const box = await loginPage.getLoginCard().boundingBox();
            const viewport = page.viewportSize();
            expect(box).not.toBeNull();
            expect(viewport).not.toBeNull();
            if (box && viewport) {
                const cardCenter = box.x + box.width / 2;
                const viewportCenter = viewport.width / 2;
                expect(Math.abs(cardCenter - viewportCenter)).toBeLessThan(100);
            }
        });
    });

    // ========== TC_NO_0003 =====================
    // TC_NO_0003 = Verify that all login-choice page elements are displayed after successful login
    // Priority   = Medium
    // =========================================
    test('TC_NO_0003: Verify that all login-choice page elements are displayed after successful login', async () => {
        await test.step('Login with valid credentials', async () => {
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        });
        await test.step('Verify "Login Successful" toast appears', async () => {
            await expect(loginChoicePage.getSuccessToast()).toBeVisible();
        });
        await test.step('Verify "Welcome back!" message appears', async () => {
            await expect(loginChoicePage.getWelcomeMessage()).toBeVisible();
        });
        await test.step('Verify "Select Login Type" heading is visible', async () => {
            await expect(loginChoicePage.getPageHeading()).toBeVisible();
        });
        await test.step('Verify "Choose where you want to login" subtext is visible', async () => {
            await expect(loginChoicePage.getPageSubtext()).toBeVisible();
        });
        await test.step('Verify "Hotel Login" button is visible', async () => {
            await expect(loginChoicePage.getHotelLoginButton()).toBeVisible();
        });
        await test.step('Verify "Back Office Login" button is visible', async () => {
            await expect(loginChoicePage.getBackOfficeButton()).toBeVisible();
        });
        await test.step('Verify "Logout" button is visible', async () => {
            await expect(loginChoicePage.getLogoutButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0004 =====================
    // TC_NO_0004 = Verify that the login page loads with the correct URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0004: Verify that the login page loads with the correct URL', async ({ page }) => {
        await test.step('Verify URL contains /backoffice/login', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });
});

});

