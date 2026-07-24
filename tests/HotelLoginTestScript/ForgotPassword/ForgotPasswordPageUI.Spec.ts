import { test, expect } from '@playwright/test';
import { HotelForgotPasswordPage } from '../../../pages/HotelPages/ForgotPassword/HotelForgotPasswordPage';
import { fetchLatestOtp } from '../shared/otp-utils';
import { withOtpLock } from '../shared/otp-mutex';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;
const OTP_EMAIL = process.env.HOTEL_OTP_EMAIL!;

test.describe('Hotel Forgot Password Page', () => {

let forgotPasswordPage: HotelForgotPasswordPage;

test.beforeEach(async ({ page }) => {
    forgotPasswordPage = new HotelForgotPasswordPage(page);
    await test.step('Navigate to Forgot Password page', async () => {
        await forgotPasswordPage.goto();
    });
});

test.describe('UI Tests', () => {

    // ========== TC_NO_0477 =====================
    // TC_NO_0477 = Verify that all forgot-password step-1 page elements are displayed correctly
    // Priority   = Medium
    // =========================================
    test('TC_NO_0477: Verify that all forgot-password step-1 page elements are displayed correctly', async ({ page }) => {
        await test.step('Verify Apycue logo is visible', async () => {
            await expect(forgotPasswordPage.getLogo()).toBeVisible();
        });
        await test.step('Verify "Forgot Password?" heading is visible', async () => {
            await expect(forgotPasswordPage.getPageHeading()).toBeVisible();
        });
        await test.step('Verify subtext is visible', async () => {
            await expect(forgotPasswordPage.getPageSubtext()).toBeVisible();
        });
        await test.step('Verify username input field is visible', async () => {
            await expect(forgotPasswordPage.getUsernameInput()).toBeVisible();
        });
        await test.step('Verify property code input field is visible', async () => {
            await expect(forgotPasswordPage.getPropertyCodeInput()).toBeVisible();
        });
        await test.step('Verify Verify button is visible and enabled', async () => {
            await expect(forgotPasswordPage.getVerifyButton()).toBeVisible();
            await expect(forgotPasswordPage.getVerifyButton()).toBeEnabled();
        });
        await test.step('Verify browser tab title contains "apycue"', async () => {
            await expect(page).toHaveTitle(/apycue/i);
        });
    });

    // ========== TC_NO_0478 =====================
    // TC_NO_0478 = Verify field labels are displayed correctly on the forgot-password form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0478: Verify field labels are displayed correctly on the forgot-password form', async () => {
        await test.step('Verify Username label is visible with correct text', async () => {
            await expect(forgotPasswordPage.getUsernameLabel()).toBeVisible();
            await expect(forgotPasswordPage.getUsernameLabel()).toHaveText('Username');
        });
        await test.step('Verify Property Code label is visible with correct text', async () => {
            await expect(forgotPasswordPage.getPropertyCodeLabel()).toBeVisible();
            await expect(forgotPasswordPage.getPropertyCodeLabel()).toHaveText('Property Code');
        });
    });

    // ========== TC_NO_0479 =====================
    // TC_NO_0479 = Verify username and property code fields have correct placeholder text
    // Priority   = Medium
    // =========================================
    test('TC_NO_0479: Verify username and property code fields have correct placeholder text', async () => {
        await test.step('Verify username placeholder is "Enter your username"', async () => {
            await expect(forgotPasswordPage.getUsernameInput()).toHaveAttribute('placeholder', 'Enter your username');
        });
        await test.step('Verify property code placeholder is "Enter your property code"', async () => {
            await expect(forgotPasswordPage.getPropertyCodeInput()).toHaveAttribute('placeholder', 'Enter your property code');
        });
    });

    // ========== TC_NO_0480 =====================
    // TC_NO_0480 = Verify email confirmation step elements are displayed after a valid step-1 submission
    // Priority   = High
    // =========================================
    test('TC_NO_0480: Verify email confirmation step elements are displayed after a valid step-1 submission', async () => {
        await test.step('Submit valid username and property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify masked email text, email input, and Verify & Continue button are visible', async () => {
            await expect(forgotPasswordPage.getMaskedEmailText()).toBeVisible();
            await expect(forgotPasswordPage.getEmailConfirmInput()).toBeVisible();
            await expect(forgotPasswordPage.getVerifyContinueButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0481 =====================
    // TC_NO_0481 = Verify forgot-password page background gradient and card styling alignment
    // Priority   = Low
    // =========================================
    test('TC_NO_0481: Verify forgot-password page background gradient and card styling alignment', async ({ page }) => {
        const gradientBg = page.locator('.bg-gradient-primary').first();
        const card = page.locator('.bg-card').first();

        await test.step('Verify gradient background container and card are visible', async () => {
            await expect(gradientBg).toBeVisible();
            await expect(card).toBeVisible();
        });
        await test.step('Verify card is horizontally centered on viewport', async () => {
            const box = await card.boundingBox();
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

    // ========== TC_NO_0482 =====================
    // TC_NO_0482 = Verify that the forgot-password page loads with the correct URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0482: Verify that the forgot-password page loads with the correct URL', async ({ page }) => {
        await test.step('Verify URL contains /forgot-password', async () => {
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0513 =====================
    // TC_NO_0513 = Verify the UI of the final Set New Password screen
    // Priority   = Medium
    // =========================================
    test('TC_NO_0513: Verify the UI of the final Set New Password screen', async ({ page }) => {
        test.setTimeout(90000);

        await withOtpLock(async () => {
            const sinceDate = new Date();

            await test.step('Complete step 1, step 2, and OTP verification with a real OTP', async () => {
                await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
                await expect(forgotPasswordPage.getResendOtpText()).toBeVisible();

                const otp = await fetchLatestOtp(sinceDate, 60000);
                expect(otp).not.toBeNull();
                await forgotPasswordPage.submitOtp(otp!);
                await expect(forgotPasswordPage.getNewPasswordInput()).toBeVisible();
            });

            await test.step('Verify New Password and Confirm Password fields are visible and masked', async () => {
                await expect(forgotPasswordPage.getNewPasswordInput()).toBeVisible();
                await expect(forgotPasswordPage.getNewPasswordInput()).toHaveAttribute('type', 'password');
                await expect(forgotPasswordPage.getConfirmPasswordInput()).toBeVisible();
                await expect(forgotPasswordPage.getConfirmPasswordInput()).toHaveAttribute('type', 'password');
            });

            await test.step('Verify the password requirement checklist items are visible', async () => {
                await expect(forgotPasswordPage.getLengthRequirement()).toBeVisible();
                await expect(forgotPasswordPage.getNumberRequirement()).toBeVisible();
                await expect(forgotPasswordPage.getLowercaseRequirement()).toBeVisible();
                await expect(forgotPasswordPage.getUppercaseRequirement()).toBeVisible();
            });

            await test.step('Verify the Update Password button is visible and enabled', async () => {
                await expect(forgotPasswordPage.getUpdatePasswordButton()).toBeVisible();
                await expect(forgotPasswordPage.getUpdatePasswordButton()).toBeEnabled();
            });
        });
    });

    // ========== TC_NO_0592 =====================
    // TC_NO_0592 = Verify the password visibility toggle shows/hides the New Password and
    // Confirm Password fields independently
    // Priority   = Medium
    // Never submits a password change (only types into the fields and toggles visibility), so
    // the account needs no restoration afterward.
    // =========================================
    test('TC_NO_0592: Verify the password visibility toggle shows/hides the New Password and Confirm Password fields', async ({ page }) => {
        test.setTimeout(120000);

        await test.step('Reach the Set New Password screen with a real OTP', async () => {
            await withOtpLock(async () => {
                const sinceDate = new Date();
                await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
                const otp = await fetchLatestOtp(sinceDate, 60000);
                expect(otp).not.toBeNull();
                await forgotPasswordPage.submitOtp(otp!);
                await expect(forgotPasswordPage.getNewPasswordInput()).toBeVisible({ timeout: 20000 });
            });
        });

        await test.step('Type into both fields and verify they start masked', async () => {
            await forgotPasswordPage.fillNewPassword('SampleValue1');
            await forgotPasswordPage.fillConfirmPassword('SampleValue2');
            await expect(forgotPasswordPage.getNewPasswordInput()).toHaveAttribute('type', 'password');
            await expect(forgotPasswordPage.getConfirmPasswordInput()).toHaveAttribute('type', 'password');
        });

        await test.step('Toggle New Password visibility and verify only that field becomes plain text', async () => {
            await forgotPasswordPage.getNewPasswordToggle().click();
            await expect(forgotPasswordPage.getNewPasswordInput()).toHaveAttribute('type', 'text');
            await expect(forgotPasswordPage.getConfirmPasswordInput()).toHaveAttribute('type', 'password');
        });

        await test.step('Toggle Confirm Password visibility and verify both fields are now plain text', async () => {
            await forgotPasswordPage.getConfirmPasswordToggle().click();
            await expect(forgotPasswordPage.getNewPasswordInput()).toHaveAttribute('type', 'text');
            await expect(forgotPasswordPage.getConfirmPasswordInput()).toHaveAttribute('type', 'text');
        });

        await test.step('Toggle New Password back and verify it re-masks independently of Confirm Password', async () => {
            await forgotPasswordPage.getNewPasswordToggle().click();
            await expect(forgotPasswordPage.getNewPasswordInput()).toHaveAttribute('type', 'password');
            await expect(forgotPasswordPage.getConfirmPasswordInput()).toHaveAttribute('type', 'text');
        });
    });
});

});
