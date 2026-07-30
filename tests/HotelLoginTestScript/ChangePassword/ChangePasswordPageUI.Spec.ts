import { test, expect } from '../shared/fixtures';
import { fetchLatestOtp } from '../shared/otp-utils';
import { withOtpLock } from '../shared/otp-mutex';
import { CREDENTIALS, OTP_EMAIL } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { username: ADMIN_USERNAME, propertyCode: ADMIN_PROPERTY_CODE } = CREDENTIALS.admin;

test.describe('Hotel Change Password Page', () => {

test.describe('UI Tests', () => {

    // ========== TC_NO_0547 =====================
    // TC_NO_0547 = Verify all Change Password step-1 page elements are displayed correctly
    // Priority   = Medium
    // =========================================
    test('TC_NO_0547: Verify all Change Password step-1 page elements are displayed correctly', async ({ changePasswordPage }) => {
        await step('Verify heading and subtext are visible', async () => {
            await expect(changePasswordPage.getPageHeading()).toBeVisible();
            await expect(changePasswordPage.getPageSubtext()).toBeVisible();
        });
        await step('Verify username and property code fields are visible', async () => {
            await expect(changePasswordPage.getUsernameInput()).toBeVisible();
            await expect(changePasswordPage.getPropertyCodeInput()).toBeVisible();
        });
        await step('Verify Verify button and Back to Dashboard button are visible', async () => {
            await expect(changePasswordPage.getVerifyButton()).toBeVisible();
            await expect(changePasswordPage.getVerifyButton()).toBeEnabled();
            await expect(changePasswordPage.getBackToDashboardButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0548 =====================
    // TC_NO_0548 = Verify username and property code fields have correct placeholder text
    // Priority   = Medium
    // =========================================
    test('TC_NO_0548: Verify username and property code fields have correct placeholder text', async ({ changePasswordPage }) => {
        await step('Verify username placeholder is "Enter your username"', async () => {
            await expect(changePasswordPage.getUsernameInput()).toHaveAttribute('placeholder', 'Enter your username');
        });
        await step('Verify property code placeholder is "Enter your property code"', async () => {
            await expect(changePasswordPage.getPropertyCodeInput()).toHaveAttribute('placeholder', 'Enter your property code');
        });
    });

    // ========== TC_NO_0595 =====================
    // TC_NO_0595 = Verify the password visibility toggle shows/hides the New Password and
    // Confirm Password fields independently
    // Priority   = Medium
    // Mirrors ForgotPassword TC_NO_0592. Never submits a password change, so no restoration needed.
    // =========================================
    test('TC_NO_0595: Verify the password visibility toggle shows/hides the New Password and Confirm Password fields', async ({ changePasswordPage }) => {
        test.setTimeout(120000);

        await step('Reach the Set New Password screen with a real OTP', async () => {
            await withOtpLock(async () => {
                const sinceDate = new Date();
                await changePasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await changePasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await changePasswordPage.clickVerifyAndContinue();
                const otp = await fetchLatestOtp(sinceDate, 60000);
                expect(otp).not.toBeNull();
                await changePasswordPage.submitOtp(otp!);
                await expect(changePasswordPage.getNewPasswordInput()).toBeVisible({ timeout: 20000 });
            });
        });

        await step('Type into both fields and verify they start masked', async () => {
            await changePasswordPage.fillNewPassword('SampleValue1');
            await changePasswordPage.fillConfirmPassword('SampleValue2');
            await expect(changePasswordPage.getNewPasswordInput()).toHaveAttribute('type', 'password');
            await expect(changePasswordPage.getConfirmPasswordInput()).toHaveAttribute('type', 'password');
        });

        await step('Toggle New Password visibility and verify only that field becomes plain text', async () => {
            await changePasswordPage.getNewPasswordToggle().click();
            await expect(changePasswordPage.getNewPasswordInput()).toHaveAttribute('type', 'text');
            await expect(changePasswordPage.getConfirmPasswordInput()).toHaveAttribute('type', 'password');
        });

        await step('Toggle Confirm Password visibility and verify both fields are now plain text', async () => {
            await changePasswordPage.getConfirmPasswordToggle().click();
            await expect(changePasswordPage.getNewPasswordInput()).toHaveAttribute('type', 'text');
            await expect(changePasswordPage.getConfirmPasswordInput()).toHaveAttribute('type', 'text');
        });

        await step('Toggle New Password back and verify it re-masks independently of Confirm Password', async () => {
            await changePasswordPage.getNewPasswordToggle().click();
            await expect(changePasswordPage.getNewPasswordInput()).toHaveAttribute('type', 'password');
            await expect(changePasswordPage.getConfirmPasswordInput()).toHaveAttribute('type', 'text');
        });
    });
});

});
