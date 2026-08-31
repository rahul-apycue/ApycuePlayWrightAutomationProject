import { test, expect } from '../shared/fixtures';
import { fetchLatestOtp } from '../shared/otp-utils';
import { withOtpLock } from '../shared/otp-mutex';
import { CREDENTIALS, OTP_EMAIL } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { username: ADMIN_USERNAME, propertyCode: ADMIN_PROPERTY_CODE } = CREDENTIALS.admin;

test.describe('Hotel Forgot Password Page', () => {

test.beforeEach(async ({ forgotPasswordPage }) => {
    await step('Navigate to Forgot Password page', async () => {
        await forgotPasswordPage.goto();
    });
});

test.describe('UI Tests', () => {

    // ========== TC_NO_0477 =====================
    // TC_NO_0477 = Verify that all forgot-password step-1 page elements are displayed correctly
    // Priority   = Medium
    // =========================================
    test('TC_NO_0477: Verify that all forgot-password step-1 page elements are displayed correctly', async ({ forgotPasswordPage, page }) => {
        await step('Verify Apycue logo is visible', async () => {
            await expect(forgotPasswordPage.logo).toBeVisible();
        });
        await step('Verify "Forgot Password?" heading is visible', async () => {
            await expect(forgotPasswordPage.pageHeading).toBeVisible();
        });
        await step('Verify subtext is visible', async () => {
            await expect(forgotPasswordPage.pageSubtext).toBeVisible();
        });
        await step('Verify username input field is visible', async () => {
            await expect(forgotPasswordPage.usernameInput).toBeVisible();
        });
        await step('Verify property code input field is visible', async () => {
            await expect(forgotPasswordPage.propertyCodeInput).toBeVisible();
        });
        await step('Verify Verify button is visible and enabled', async () => {
            await expect(forgotPasswordPage.verifyButton).toBeVisible();
            await expect(forgotPasswordPage.verifyButton).toBeEnabled();
        });
        await step('Verify browser tab title contains "apycue"', async () => {
            await expect(page).toHaveTitle(/apycue/i);
        });
    });

    // ========== TC_NO_0478 =====================
    // TC_NO_0478 = Verify field labels are displayed correctly on the forgot-password form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0478: Verify field labels are displayed correctly on the forgot-password form', async ({ forgotPasswordPage }) => {
        await step('Verify Username label is visible with correct text', async () => {
            await expect(forgotPasswordPage.usernameLabel).toBeVisible();
            await expect(forgotPasswordPage.usernameLabel).toHaveText('Username');
        });
        await step('Verify Property Code label is visible with correct text', async () => {
            await expect(forgotPasswordPage.propertyCodeLabel).toBeVisible();
            await expect(forgotPasswordPage.propertyCodeLabel).toHaveText('Property Code');
        });
    });

    // ========== TC_NO_0479 =====================
    // TC_NO_0479 = Verify username and property code fields have correct placeholder text
    // Priority   = Medium
    // =========================================
    test('TC_NO_0479: Verify username and property code fields have correct placeholder text', async ({ forgotPasswordPage }) => {
        await step('Verify username placeholder is "Enter your username"', async () => {
            await expect(forgotPasswordPage.usernameInput).toHaveAttribute('placeholder', 'Enter your username');
        });
        await step('Verify property code placeholder is "Enter your property code"', async () => {
            await expect(forgotPasswordPage.propertyCodeInput).toHaveAttribute('placeholder', 'Enter your property code');
        });
    });

    // ========== TC_NO_0480 =====================
    // TC_NO_0480 = Verify email confirmation step elements are displayed after a valid step-1 submission
    // Priority   = High
    // =========================================
    test('TC_NO_0480: Verify email confirmation step elements are displayed after a valid step-1 submission', async ({ forgotPasswordPage }) => {
        await step('Submit valid username and property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await step('Verify masked email text, email input, and Verify & Continue button are visible', async () => {
            await expect(forgotPasswordPage.maskedEmailText).toBeVisible();
            await expect(forgotPasswordPage.emailConfirmInput).toBeVisible();
            await expect(forgotPasswordPage.verifyContinueButton).toBeVisible();
        });
    });

    // ========== TC_NO_0481 =====================
    // TC_NO_0481 = Verify forgot-password page background gradient and card styling alignment
    // Priority   = Low
    // =========================================
    test('TC_NO_0481: Verify forgot-password page background gradient and card styling alignment', async ({ page }) => {
        const gradientBg = page.locator('.bg-gradient-primary').first();
        const card = page.locator('.bg-card').first();

        await step('Verify gradient background container and card are visible', async () => {
            await expect(gradientBg).toBeVisible();
            await expect(card).toBeVisible();
        });
        await step('Verify card is horizontally centered on viewport', async () => {
            const box = await card.boundingBox();
            const viewport = page.viewportSize();
            if (!box || !viewport) {
                throw new Error('Could not measure the card or viewport — boundingBox()/viewportSize() returned null.');
            }
            const cardCenter = box.x + box.width / 2;
            const viewportCenter = viewport.width / 2;
            expect(Math.abs(cardCenter - viewportCenter)).toBeLessThan(100);
        });
    });

    // ========== TC_NO_0482 =====================
    // TC_NO_0482 = Verify that the forgot-password page loads with the correct URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0482: Verify that the forgot-password page loads with the correct URL', async ({ page }) => {
        await step('Verify URL contains /forgot-password', async () => {
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0513 =====================
    // TC_NO_0513 = Verify the UI of the final Set New Password screen
    // Priority   = Medium
    // =========================================
    test('TC_NO_0513: Verify the UI of the final Set New Password screen', async ({ forgotPasswordPage, page }) => {
        test.setTimeout(90000);

        await withOtpLock(async () => {
            const sinceDate = new Date();

            await step('Complete step 1, step 2, and OTP verification with a real OTP', async () => {
                await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
                await expect(forgotPasswordPage.resendOtpText).toBeVisible();

                const otp = await fetchLatestOtp(sinceDate, 60000);
                expect(otp).not.toBeNull();
                await forgotPasswordPage.submitOtp(otp!);
                await expect(forgotPasswordPage.newPasswordInput).toBeVisible();
            });

            await step('Verify New Password and Confirm Password fields are visible and masked', async () => {
                await expect(forgotPasswordPage.newPasswordInput).toBeVisible();
                await expect(forgotPasswordPage.newPasswordInput).toHaveAttribute('type', 'password');
                await expect(forgotPasswordPage.confirmPasswordInput).toBeVisible();
                await expect(forgotPasswordPage.confirmPasswordInput).toHaveAttribute('type', 'password');
            });

            await step('Verify the password requirement checklist items are visible', async () => {
                await expect(forgotPasswordPage.lengthRequirement).toBeVisible();
                await expect(forgotPasswordPage.numberRequirement).toBeVisible();
                await expect(forgotPasswordPage.lowercaseRequirement).toBeVisible();
                await expect(forgotPasswordPage.uppercaseRequirement).toBeVisible();
            });

            await step('Verify the Update Password button is visible and enabled', async () => {
                await expect(forgotPasswordPage.updatePasswordButton).toBeVisible();
                await expect(forgotPasswordPage.updatePasswordButton).toBeEnabled();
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
    test('TC_NO_0592: Verify the password visibility toggle shows/hides the New Password and Confirm Password fields', async ({ forgotPasswordPage, page }) => {
        test.setTimeout(120000);

        await step('Reach the Set New Password screen with a real OTP', async () => {
            await withOtpLock(async () => {
                const sinceDate = new Date();
                await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
                const otp = await fetchLatestOtp(sinceDate, 60000);
                expect(otp).not.toBeNull();
                await forgotPasswordPage.submitOtp(otp!);
                await expect(forgotPasswordPage.newPasswordInput).toBeVisible({ timeout: 20000 });
            });
        });

        await step('Type into both fields and verify they start masked', async () => {
            await forgotPasswordPage.fillNewPassword('SampleValue1');
            await forgotPasswordPage.fillConfirmPassword('SampleValue2');
            await expect(forgotPasswordPage.newPasswordInput).toHaveAttribute('type', 'password');
            await expect(forgotPasswordPage.confirmPasswordInput).toHaveAttribute('type', 'password');
        });

        await step('Toggle New Password visibility and verify only that field becomes plain text', async () => {
            await forgotPasswordPage.newPasswordToggle.click();
            await expect(forgotPasswordPage.newPasswordInput).toHaveAttribute('type', 'text');
            await expect(forgotPasswordPage.confirmPasswordInput).toHaveAttribute('type', 'password');
        });

        await step('Toggle Confirm Password visibility and verify both fields are now plain text', async () => {
            await forgotPasswordPage.confirmPasswordToggle.click();
            await expect(forgotPasswordPage.newPasswordInput).toHaveAttribute('type', 'text');
            await expect(forgotPasswordPage.confirmPasswordInput).toHaveAttribute('type', 'text');
        });

        await step('Toggle New Password back and verify it re-masks independently of Confirm Password', async () => {
            await forgotPasswordPage.newPasswordToggle.click();
            await expect(forgotPasswordPage.newPasswordInput).toHaveAttribute('type', 'password');
            await expect(forgotPasswordPage.confirmPasswordInput).toHaveAttribute('type', 'text');
        });
    });
});

});
