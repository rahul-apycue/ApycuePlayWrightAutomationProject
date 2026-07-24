import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { HotelChangePasswordPage } from '../../../pages/HotelPages/ChangePassword/HotelChangePasswordPage';
import { waitForToastMessage } from '../shared/hotel-test-utils';
import { fetchLatestOtp } from '../shared/otp-utils';
import { withOtpLock } from '../shared/otp-mutex';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;
const OTP_EMAIL = process.env.HOTEL_OTP_EMAIL!;

test.describe('Hotel Change Password Page', () => {

let loginPage: HotelLoginPage;
let dashboardPage: HotelDashboardPage;
let changePasswordPage: HotelChangePasswordPage;

test.beforeEach(async ({ page }) => {
    loginPage = new HotelLoginPage(page);
    dashboardPage = new HotelDashboardPage(page);
    changePasswordPage = new HotelChangePasswordPage(page);
    await test.step('Login with valid active admin credentials', async () => {
        await loginPage.goto();
        await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
        await expect(page).toHaveURL(/\/dashboard/);
    });
});

test.describe('Functional Tests', () => {

    // ========== TC_NO_0540 =====================
    // TC_NO_0540 = Verify accessing "Change Password" from the account menu navigates to /dashboard/change-password
    // Priority   = High
    // =========================================
    test('TC_NO_0540: Verify accessing "Change Password" from the account menu navigates to /dashboard/change-password', async ({ page }) => {
        await test.step('Open the account menu and click Change Password', async () => {
            await dashboardPage.openChangePassword();
        });
        await test.step('Verify the Change Password page loads', async () => {
            await expect(page).toHaveURL(/\/dashboard\/change-password/);
            await expect(changePasswordPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0541 =====================
    // TC_NO_0541 = Verify submitting the logged-in user's own username and property code proceeds to email confirmation
    // Priority   = High
    // =========================================
    test('TC_NO_0541: Verify submitting the logged-in user\'s own username and property code proceeds to email confirmation', async ({ page }) => {
        await test.step('Navigate to Change Password and submit valid username/property code', async () => {
            await dashboardPage.openChangePassword();
            await changePasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify masked email confirmation UI is shown', async () => {
            await expect(changePasswordPage.getMaskedEmailText()).toBeVisible();
            await expect(changePasswordPage.getEmailConfirmInput()).toBeVisible();
            await expect(changePasswordPage.getVerifyContinueButton()).toBeVisible();
            await expect(page).toHaveURL(/\/dashboard\/change-password/);
        });
    });

    // ========== TC_NO_0542 =====================
    // TC_NO_0542 = Verify the complete Change Password flow: real OTP verification, password update,
    // "Go to Dashboard" keeps the session authenticated without requiring re-login, and the account
    // can log in again afterward with the (unchanged) password
    // Priority   = High
    // =========================================
    test('TC_NO_0542: Verify the complete Change Password flow updates the password and keeps the session authenticated', async ({ page }) => {
        test.setTimeout(150000);

        await test.step('Navigate to Change Password and submit valid username/property code', async () => {
            await dashboardPage.openChangePassword();
            await changePasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });

        await withOtpLock(async () => {
            const sinceDate = new Date();

            await test.step('Confirm email address to trigger the OTP email', async () => {
                await changePasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await changePasswordPage.clickVerifyAndContinue();
                await expect(changePasswordPage.getResendOtpText()).toBeVisible();
            });

            await test.step('Fetch and submit the real OTP, retrying if a concurrent test raced us for the inbox', async () => {
                const triedCodes: string[] = [];
                let accepted = false;

                for (let attempt = 1; attempt <= 4 && !accepted; attempt++) {
                    const otp = await fetchLatestOtp(sinceDate, 25000, triedCodes);
                    expect(otp, `no new OTP email found on attempt ${attempt}`).not.toBeNull();
                    if (!otp) break;

                    triedCodes.push(otp);
                    await changePasswordPage.submitOtp(otp);

                    const outcome = await Promise.race([
                        changePasswordPage.getNewPasswordInput().waitFor({ state: 'visible', timeout: 15000 }).then(() => 'success').catch(() => 'timeout'),
                        changePasswordPage.getOtpErrorText().waitFor({ state: 'visible', timeout: 15000 }).then(() => 'failure').catch(() => 'timeout'),
                    ]);
                    accepted = outcome === 'success';
                }

                expect(accepted).toBeTruthy();
            });
        });

        await test.step('Set the new password back to the same value (also verified elsewhere that reuse is allowed)', async () => {
            await changePasswordPage.setNewPassword(ADMIN_PASSWORD, ADMIN_PASSWORD);
        });

        await test.step('Verify the "Password Changed Successful" confirmation screen is shown', async () => {
            await expect(changePasswordPage.getPasswordChangedSuccessHeading()).toBeVisible();
        });

        await test.step('Click "Go to Dashboard" and verify the session is still authenticated (no re-login required)', async () => {
            await changePasswordPage.clickGoToDashboard();
            await expect(page).toHaveURL(/\/dashboard$/);
            await expect(dashboardPage.getAvatarButton()).toBeVisible();
        });

        await test.step('Verify the account can still log in fresh with the (unchanged) password', async () => {
            // The current page is still authenticated (confirmed above), and navigating
            // an already-authenticated session to /login redirects away before the form
            // ever renders — so a fresh login has to happen in an independent context.
            const freshContext = await page.context().browser()!.newContext();
            const freshPage = await freshContext.newPage();
            const freshLoginPage = new HotelLoginPage(freshPage);

            await freshLoginPage.goto();
            await freshLoginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            const shown = await waitForToastMessage(freshPage, /Login successful/i);
            expect(shown).toBeTruthy();
            await expect(freshPage).toHaveURL(/\/dashboard/);

            await freshContext.close();
        });
    });

    // ========== TC_NO_0597 =====================
    // TC_NO_0597 = Verify masked email text is displayed with partial reveal format
    // Priority   = Medium
    // Mirrors ForgotPassword TC_NO_0460 — never covered for the authenticated Change Password flow.
    // =========================================
    test('TC_NO_0597: Verify masked email text is displayed with partial reveal format', async () => {
        await test.step('Navigate to Change Password and submit valid username/property code', async () => {
            await dashboardPage.openChangePassword();
            await changePasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify masked email text contains asterisks masking part of the address', async () => {
            await expect(changePasswordPage.getMaskedEmailText()).toBeVisible();
            const text = await changePasswordPage.getMaskedEmailText().textContent();
            expect(text).toMatch(/\*+/);
            expect(text).toMatch(/@/);
        });
    });

    // ========== TC_NO_0598 =====================
    // TC_NO_0598 = Verify OTP screen displays a "Resend OTP" countdown timer
    // Priority   = Medium
    // Mirrors ForgotPassword TC_NO_0492.
    // =========================================
    test('TC_NO_0598: Verify OTP screen displays a "Resend OTP" countdown timer', async () => {
        await test.step('Navigate to Change Password and submit valid username/property code', async () => {
            await dashboardPage.openChangePassword();
            await changePasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await withOtpLock(async () => {
            await test.step('Confirm email to reach the OTP screen', async () => {
                await changePasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await changePasswordPage.clickVerifyAndContinue();
            });
            await test.step('Verify the "Resend OTP in" countdown text is visible', async () => {
                await expect(changePasswordPage.getResendOtpText()).toBeVisible();
            });
        });
    });

    // ========== TC_NO_0599 =====================
    // TC_NO_0599 = Verify entering an incorrect OTP shows an "Invalid or expired OTP" error and
    // stays on the OTP step
    // Priority   = High
    // Mirrors ForgotPassword TC_NO_0491.
    // =========================================
    test('TC_NO_0599: Verify entering an incorrect OTP shows an "Invalid or expired OTP" error and stays on the OTP step', async () => {
        await test.step('Navigate to Change Password and submit valid username/property code', async () => {
            await dashboardPage.openChangePassword();
            await changePasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await withOtpLock(async () => {
            await test.step('Confirm email to reach the OTP screen', async () => {
                await changePasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await changePasswordPage.clickVerifyAndContinue();
                await expect(changePasswordPage.getResendOtpText()).toBeVisible();
            });
            await test.step('Submit an incorrect OTP', async () => {
                await changePasswordPage.submitOtp('000000');
            });
            await test.step('Verify "Invalid or expired OTP" error is shown and OTP step remains', async () => {
                await expect(changePasswordPage.getOtpErrorText()).toBeVisible();
                await expect(changePasswordPage.getResendOtpText()).toBeVisible();
            });
        });
    });

    // ========== TC_NO_0600 =====================
    // TC_NO_0600 = Verify an OTP is invalidated after one successful use
    // Priority   = High
    // Mirrors ForgotPassword TC_NO_0511. Never completes a real password change (abandons the
    // first OTP session right after verifying it, before reaching the Update Password click), so
    // no account restoration is needed.
    // =========================================
    test('TC_NO_0600: Verify an OTP is invalidated after one successful use', async () => {
        test.setTimeout(150000);

        await withOtpLock(async () => {
            let otp: string | null = null;

            await test.step('Complete the flow once with a real OTP and reach the Set New Password screen', async () => {
                const sinceDate = new Date();
                await dashboardPage.openChangePassword();
                await changePasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await changePasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await changePasswordPage.clickVerifyAndContinue();
                await expect(changePasswordPage.getResendOtpText()).toBeVisible();

                otp = await fetchLatestOtp(sinceDate, 60000);
                expect(otp).not.toBeNull();
                await changePasswordPage.submitOtp(otp!);
                await expect(changePasswordPage.getNewPasswordInput()).toBeVisible();
            });

            await test.step('Start a fresh Change Password flow and reach the OTP screen again', async () => {
                await changePasswordPage.goto();
                await changePasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await changePasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await changePasswordPage.clickVerifyAndContinue();
                await expect(changePasswordPage.getResendOtpText()).toBeVisible();
            });

            await test.step('Reuse the already-consumed OTP and verify it is rejected', async () => {
                await changePasswordPage.submitOtp(otp!);
                await expect(changePasswordPage.getOtpErrorText()).toBeVisible();
                await expect(changePasswordPage.getNewPasswordInput()).not.toBeVisible();
            });
        });
    });
});

});
