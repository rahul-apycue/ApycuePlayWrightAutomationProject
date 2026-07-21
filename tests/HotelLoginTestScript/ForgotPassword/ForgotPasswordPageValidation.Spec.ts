import { test, expect } from '@playwright/test';
import { HotelForgotPasswordPage } from '../../../pages/HotelPages/ForgotPassword/HotelForgotPasswordPage';
import { waitForToastMessage } from '../shared/hotel-test-utils';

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

    test.describe('Validation Tests', () => {

        // ========== TC_NO_0483 =====================
        // TC_NO_0483 = Verify username field shows required error when left empty
        // Priority   = High
        // =========================================
        test('TC_NO_0483: Verify username field shows required error when left empty', async ({ page }) => {
            await test.step('Fill property code, leave username empty, and submit', async () => {
                await forgotPasswordPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
                await forgotPasswordPage.clickVerify();
            });
            await test.step('Verify "Username is required" inline error is shown and page does not navigate', async () => {
                await expect(forgotPasswordPage.getUsernameRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/forgot-password/);
            });
        });

        // ========== TC_NO_0484 =====================
        // TC_NO_0484 = Verify property code field shows required error when left empty
        // Priority   = High
        // =========================================
        test('TC_NO_0484: Verify property code field shows required error when left empty', async ({ page }) => {
            await test.step('Fill username, leave property code empty, and submit', async () => {
                await forgotPasswordPage.fillUsername(ADMIN_USERNAME);
                await forgotPasswordPage.clickVerify();
            });
            await test.step('Verify "Property code is required" inline error is shown and page does not navigate', async () => {
                await expect(forgotPasswordPage.getPropertyCodeRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/forgot-password/);
            });
        });

        // ========== TC_NO_0485 =====================
        // TC_NO_0485 = Verify both inline validation errors appear together when submitting an empty form
        // Priority   = High
        // =========================================
        test('TC_NO_0485: Verify both inline validation errors appear together when submitting an empty form', async ({ page }) => {
            await test.step('Submit the form with all fields empty', async () => {
                await forgotPasswordPage.clickVerify();
            });
            await test.step('Verify both inline errors are shown', async () => {
                await expect(forgotPasswordPage.getUsernameRequiredError()).toBeVisible();
                await expect(forgotPasswordPage.getPropertyCodeRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/forgot-password/);
            });
        });

        // ========== TC_NO_0486 =====================
        // TC_NO_0486 = Verify username field accepts special characters without breaking the UI
        // Priority   = Medium
        // =========================================
        test('TC_NO_0486: Verify username field accepts special characters without breaking the UI', async () => {
            const specialUsername = `admin!#$%&'*+/=?^_\`{|}~`;
            await test.step('Enter username with special characters', async () => {
                await forgotPasswordPage.fillUsername(specialUsername);
            });
            await test.step('Verify the exact value is retained in the field', async () => {
                await expect(forgotPasswordPage.getUsernameInput()).toHaveValue(specialUsername);
            });
        });

        // ========== TC_NO_0487 =====================
        // TC_NO_0487 = Verify very long username input is handled without UI break
        // Priority   = Medium
        // =========================================
        test('TC_NO_0487: Verify very long username input is handled without UI break', async () => {
            const longUsername = 'a'.repeat(250);
            await test.step('Fill a very long username and verify the field accepts input safely', async () => {
                await forgotPasswordPage.fillUsername(longUsername);
                const stored = await forgotPasswordPage.getUsernameInput().inputValue();
                expect(stored.length).toBeGreaterThan(0);
            });
            await test.step('Verify critical controls remain visible', async () => {
                await expect(forgotPasswordPage.getPropertyCodeInput()).toBeVisible();
                await expect(forgotPasswordPage.getVerifyButton()).toBeVisible();
            });
        });

        // ========== TC_NO_0488 =====================
        // TC_NO_0488 = Verify property code field accepts numeric input correctly
        // Priority   = Low
        // =========================================
        test('TC_NO_0488: Verify property code field accepts numeric input correctly', async () => {
            await test.step('Enter a numeric property code', async () => {
                await forgotPasswordPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
            });
            await test.step('Verify the value is stored correctly', async () => {
                await expect(forgotPasswordPage.getPropertyCodeInput()).toHaveValue(ADMIN_PROPERTY_CODE);
            });
        });

        // ========== TC_NO_0489 =====================
        // TC_NO_0489 = Verify non-numeric property code is rejected without crashing the page
        // Priority   = Medium
        // =========================================
        test('TC_NO_0489: Verify non-numeric property code is rejected without crashing the page', async ({ page }) => {
            await test.step('Submit a non-numeric property code with a valid username', async () => {
                await forgotPasswordPage.submit(ADMIN_USERNAME, 'abcXYZ');
            });
            await test.step('Verify verification fails safely and critical controls remain visible', async () => {
                const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
                expect(shown).toBeTruthy();
                await expect(forgotPasswordPage.getVerifyButton()).toBeVisible();
                await expect(page).toHaveURL(/\/forgot-password/);
            });
        });

        // ========== TC_NO_0490 =====================
        // TC_NO_0490 = Verify verification is blocked for invalid username/property code combinations
        // Priority   = High
        // =========================================
        test('TC_NO_0490: Verify verification is blocked for invalid username/property code combinations', async ({ page }) => {
            await test.step('Submit a mismatched username and property code pair', async () => {
                await forgotPasswordPage.submit('nonexistentuser12345', '99999999');
            });
            await test.step('Verify user remains on the forgot-password route', async () => {
                await expect(page).toHaveURL(/\/forgot-password/);
            });
        });

        // ========== TC_NO_0527 =====================
        // TC_NO_0527 = Verify submitting an over-limit username on the Forgot Password page is handled safely
        // Priority   = Medium
        // =========================================
        test('TC_NO_0527: Verify submitting an over-limit username on the Forgot Password page is handled safely', async ({ page }) => {
            await test.step('Submit a 60-character username with a valid property code', async () => {
                await forgotPasswordPage.submit('a'.repeat(60), ADMIN_PROPERTY_CODE);
            });
            await test.step('Verify verification fails safely and the form remains usable', async () => {
                const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code|shorter than or equal/i);
                expect(shown).toBeTruthy();
                await expect(page).toHaveURL(/\/forgot-password/);
                await expect(forgotPasswordPage.getVerifyButton()).toBeVisible();
            });
        });
    });
});
