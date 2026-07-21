import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelForgotPasswordPage } from '../../../pages/HotelPages/ForgotPassword/HotelForgotPasswordPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Forgot Password Page', () => {

    let forgotPasswordPage: HotelForgotPasswordPage;

    test.beforeEach(async ({ page }) => {
        forgotPasswordPage = new HotelForgotPasswordPage(page);
        await test.step('Navigate to Forgot Password page', async () => {
            await forgotPasswordPage.goto();
        });
    });

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0466 =====================
        // TC_NO_0466 = Verify direct navigation to /forgot-password loads the page without authentication
        // Priority   = High
        // =========================================
        test('TC_NO_0466: Verify direct navigation to /forgot-password loads the page without authentication', async ({ page }) => {
            await test.step('Verify URL and heading load correctly for an unauthenticated visitor', async () => {
                await expect(page).toHaveURL(/\/forgot-password/);
                await expect(forgotPasswordPage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0467 =====================
        // TC_NO_0467 = Verify user remains on /forgot-password after a failed verification attempt
        // Priority   = Medium
        // =========================================
        test('TC_NO_0467: Verify user remains on /forgot-password after a failed verification attempt', async ({ page }) => {
            await test.step('Submit an invalid property code', async () => {
                await forgotPasswordPage.submit(ADMIN_USERNAME, '99999999');
            });
            await test.step('Verify URL remains on /forgot-password', async () => {
                await expect(page).toHaveURL(/\/forgot-password/);
            });
        });

        // ========== TC_NO_0468 =====================
        // TC_NO_0468 = Verify navigating from the Login page's "Forgot Password?" link lands on the correct page
        // Priority   = High
        // =========================================
        test('TC_NO_0468: Verify navigating from the Login page\'s "Forgot Password?" link lands on the correct page', async ({ page }) => {
            const loginPage = new HotelLoginPage(page);

            await test.step('Go to Login page and click Forgot Password link', async () => {
                await loginPage.goto();
                await loginPage.clickForgotPassword();
            });
            await test.step('Verify URL and heading match the Forgot Password page', async () => {
                await expect(page).toHaveURL(/\/forgot-password/);
                await expect(forgotPasswordPage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0469 =====================
        // TC_NO_0469 = Verify reloading the forgot-password page resets the two-step flow back to step 1
        // Priority   = Medium
        // =========================================
        test('TC_NO_0469: Verify reloading the forgot-password page resets the two-step flow back to step 1', async ({ page }) => {
            await test.step('Complete step 1 to reach the email confirmation step', async () => {
                await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await expect(forgotPasswordPage.getEmailConfirmInput()).toBeVisible();
            });
            await test.step('Reload the page and verify step 1 fields are shown again', async () => {
                await page.reload();
                await expect(forgotPasswordPage.getUsernameInput()).toBeVisible();
                await expect(forgotPasswordPage.getPropertyCodeInput()).toBeVisible();
            });
        });

        // ========== TC_NO_0470 =====================
        // TC_NO_0470 = Verify browser back navigation from forgot-password (reached via link) returns to the login page
        // Priority   = Medium
        // =========================================
        test('TC_NO_0470: Verify browser back navigation from forgot-password (reached via link) returns to the login page', async ({ page }) => {
            const loginPage = new HotelLoginPage(page);

            await test.step('Go to Login page and click Forgot Password link', async () => {
                await loginPage.goto();
                await loginPage.clickForgotPassword();
                await expect(page).toHaveURL(/\/forgot-password/);
            });
            await test.step('Navigate back and verify user returns to the login page', async () => {
                await page.goBack();
                await expect(page).toHaveURL(/\/login/);
            });
        });
    });
});
