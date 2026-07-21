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
});

});

