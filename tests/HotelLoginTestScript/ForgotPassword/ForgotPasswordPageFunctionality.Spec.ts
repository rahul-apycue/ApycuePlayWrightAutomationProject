import { test, expect } from '@playwright/test';
import { HotelForgotPasswordPage } from '../../../pages/HotelPages/ForgotPassword/HotelForgotPasswordPage';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { waitForToastMessage } from '../shared/hotel-test-utils';
import { fetchLatestOtp } from '../shared/otp-utils';
import { withOtpLock } from '../shared/otp-mutex';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;
const DEACTIVATED_ADMIN_PROPERTY_CODE = process.env.HOTEL_DEACTIVATED_ADMIN_PROPERTY_CODE!;
const OTP_EMAIL = process.env.HOTEL_OTP_EMAIL!;

test.describe('Hotel Forgot Password Page', () => {

let forgotPasswordPage: HotelForgotPasswordPage;
let loginPage: HotelLoginPage;

test.beforeEach(async ({ page }) => {
    forgotPasswordPage = new HotelForgotPasswordPage(page);
    loginPage = new HotelLoginPage(page);
    await test.step('Navigate to Forgot Password page', async () => {
        await forgotPasswordPage.goto();
    });
});

test.describe('Functional Tests', () => {

    // ========== TC_NO_0458 =====================
    // TC_NO_0458 = Verify submitting valid username and property code proceeds to email confirmation step
    // Priority   = High
    // =========================================
    test('TC_NO_0458: Verify submitting valid username and property code proceeds to email confirmation step', async ({ page }) => {
        await test.step('Submit valid username and property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify masked email confirmation UI is shown', async () => {
            await expect(forgotPasswordPage.getMaskedEmailText()).toBeVisible();
            await expect(forgotPasswordPage.getEmailConfirmInput()).toBeVisible();
            await expect(forgotPasswordPage.getVerifyContinueButton()).toBeVisible();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0459 =====================
    // TC_NO_0459 = Verify "User verified" success toast appears after valid step-1 submission
    // Priority   = Medium
    // =========================================
    test('TC_NO_0459: Verify "User verified" success toast appears after valid step-1 submission', async ({ page }) => {
        await test.step('Submit valid username and property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify "User verified" toast is shown', async () => {
            const shown = await waitForToastMessage(page, /User verified/i);
            expect(shown).toBeTruthy();
        });
    });

    // ========== TC_NO_0460 =====================
    // TC_NO_0460 = Verify masked email text is displayed with partial reveal format
    // Priority   = Medium
    // =========================================
    test('TC_NO_0460: Verify masked email text is displayed with partial reveal format', async () => {
        await test.step('Submit valid username and property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify masked email text contains asterisks masking part of the address', async () => {
            await expect(forgotPasswordPage.getMaskedEmailText()).toBeVisible();
            const text = await forgotPasswordPage.getMaskedEmailText().textContent();
            expect(text).toMatch(/\*+/);
            expect(text).toMatch(/@/);
        });
    });

    // ========== TC_NO_0461 =====================
    // TC_NO_0461 = Verify submitting an invalid/non-existent property code shows verification failed message
    // Priority   = High
    // =========================================
    test('TC_NO_0461: Verify submitting an invalid/non-existent property code shows verification failed message', async ({ page }) => {
        await test.step('Submit valid username with non-existent property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, '99999999');
        });
        await test.step('Verify "Verification failed" / "Invalid username or hotel code" is shown', async () => {
            const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0462 =====================
    // TC_NO_0462 = Verify submitting a non-existent username shows the same generic verification failed message
    // Priority   = High
    // =========================================
    test('TC_NO_0462: Verify submitting a non-existent username shows the same generic verification failed message', async ({ page }) => {
        await test.step('Submit non-existent username with valid property code', async () => {
            await forgotPasswordPage.submit('nonexistentuser12345', ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify "Verification failed" / "Invalid username or hotel code" is shown', async () => {
            const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0463 =====================
    // TC_NO_0463 = Verify forgot-password attempt for a deactivated hotel's property code shows the generic invalid message
    // Priority   = High
    // =========================================
    test('TC_NO_0463: Verify forgot-password attempt for a deactivated hotel\'s property code shows the generic invalid message', async ({ page }) => {
        await test.step('Submit admin username with deactivated hotel property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, DEACTIVATED_ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify generic "Invalid username or hotel code" is shown (no hotel-status leak)', async () => {
            const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0464 =====================
    // TC_NO_0464 = Verify entering a confirmation email and clicking "Verify & Continue" proceeds to the OTP step
    // Priority   = High
    // =========================================
    test('TC_NO_0464: Verify entering a confirmation email and clicking "Verify & Continue" proceeds to the OTP step', async ({ page }) => {
        await test.step('Complete step 1 with valid username and property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
            await expect(forgotPasswordPage.getEmailConfirmInput()).toBeVisible();
        });
        // A fresh OTP request for this shared account can invalidate another test's
        // still-pending OTP, so the dispatch-and-observe window is mutually exclusive.
        await withOtpLock(async () => {
            await test.step('Enter an email address and click Verify & Continue', async () => {
                await forgotPasswordPage.fillEmailConfirmation('someone@example.com');
                await forgotPasswordPage.clickVerifyAndContinue();
            });
            await test.step('Verify OTP verification step is shown', async () => {
                const shown = await waitForToastMessage(page, /OTP sent|check your email/i);
                expect(shown).toBeTruthy();
            });
        });
    });

    // ========== TC_NO_0465 =====================
    // TC_NO_0465 = Verify forgot-password form submits via Enter key
    // Priority   = Medium
    // =========================================
    test('TC_NO_0465: Verify forgot-password form submits via Enter key', async () => {
        await test.step('Enter valid username and property code', async () => {
            await forgotPasswordPage.fillUsername(ADMIN_USERNAME);
            await forgotPasswordPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
        });
        await test.step('Press Enter on property code field', async () => {
            await forgotPasswordPage.getPropertyCodeInput().press('Enter');
        });
        await test.step('Verify email confirmation step is shown', async () => {
            await expect(forgotPasswordPage.getEmailConfirmInput()).toBeVisible();
        });
    });

    // ========== TC_NO_0491 =====================
    // TC_NO_0491 = Verify entering an incorrect OTP shows an "Invalid or expired OTP" error and stays on the OTP step
    // Priority   = High
    // =========================================
    test('TC_NO_0491: Verify entering an incorrect OTP shows an "Invalid or expired OTP" error and stays on the OTP step', async ({ page }) => {
        await test.step('Complete step 1 with valid username and property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await withOtpLock(async () => {
            await test.step('Confirm email to reach the OTP screen', async () => {
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
                await expect(forgotPasswordPage.getResendOtpText()).toBeVisible();
            });
            await test.step('Submit an incorrect OTP', async () => {
                await forgotPasswordPage.submitOtp('000000');
            });
            await test.step('Verify "Invalid or expired OTP" error is shown and OTP step remains', async () => {
                await expect(forgotPasswordPage.getOtpErrorText()).toBeVisible();
                await expect(forgotPasswordPage.getResendOtpText()).toBeVisible();
            });
        });
    });

    // ========== TC_NO_0492 =====================
    // TC_NO_0492 = Verify OTP screen displays a "Resend OTP" countdown timer
    // Priority   = Medium
    // =========================================
    test('TC_NO_0492: Verify OTP screen displays a "Resend OTP" countdown timer', async ({ page }) => {
        await test.step('Complete step 1 with valid username and property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });
        await withOtpLock(async () => {
            await test.step('Confirm email to reach the OTP screen', async () => {
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
            });
            await test.step('Verify the "Resend OTP in" countdown text is visible', async () => {
                await expect(forgotPasswordPage.getResendOtpText()).toBeVisible();
            });
        });
    });

    // ========== TC_NO_0493 =====================
    // TC_NO_0493 = Verify the complete forgot-password flow: real OTP verification, live password
    // requirement checklist, mismatched confirm-password rejection, successful password update, and
    // that the account can log in again afterward with the new password
    // Priority   = High
    // =========================================
    test('TC_NO_0493: Verify the complete forgot-password flow resets the password and the account can log in again with it', async ({ page }) => {
        test.setTimeout(150000);

        await test.step('Submit valid username and property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
        });

        // Dispatching and consuming the OTP is the racy part shared with other tests —
        // hold the lock only through successful verification, then release it since the
        // remaining steps (password checklist, update, relogin) don't touch the mailbox.
        // sinceDate is captured AFTER acquiring the lock (and right before dispatch) —
        // capturing it earlier could pre-date time spent waiting for the lock, widening
        // the search window enough to catch a sibling test's OTP email instead of ours.
        await withOtpLock(async () => {
            const sinceDate = new Date();

            await test.step('Confirm email address to trigger the OTP email', async () => {
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
                await expect(forgotPasswordPage.getResendOtpText()).toBeVisible();
            });

            await test.step('Fetch and submit the real OTP, retrying if a concurrent test raced us for the inbox', async () => {
                const triedCodes: string[] = [];
                let accepted = false;

                for (let attempt = 1; attempt <= 4 && !accepted; attempt++) {
                    const otp = await fetchLatestOtp(sinceDate, 25000, triedCodes);
                    expect(otp, `no new OTP email found on attempt ${attempt}`).not.toBeNull();
                    if (!otp) break;

                    triedCodes.push(otp);
                    await forgotPasswordPage.submitOtp(otp);

                    // Race the success/failure signals instead of guessing a fixed
                    // timeout — a short guess reads a slow-but-successful verify API
                    // call as a failure, triggering a needless (and state-corrupting)
                    // retry once no further OTP email actually exists to find.
                    const outcome = await Promise.race([
                        forgotPasswordPage.getNewPasswordInput().waitFor({ state: 'visible', timeout: 15000 }).then(() => 'success').catch(() => 'timeout'),
                        forgotPasswordPage.getOtpErrorText().waitFor({ state: 'visible', timeout: 15000 }).then(() => 'failure').catch(() => 'timeout'),
                    ]);
                    accepted = outcome === 'success';
                }

                expect(accepted).toBeTruthy();
            });
        });

        await test.step('Verify the password requirement checklist updates live for a weak password', async () => {
            await forgotPasswordPage.fillNewPassword('abc');
            await expect(page.getByText(/Requirement not met/i).first()).toBeVisible();
        });

        await test.step('Verify the checklist shows all requirements met for a strong password', async () => {
            await forgotPasswordPage.fillNewPassword(ADMIN_PASSWORD);
            await expect(page.getByText(/Requirement met/i).first()).toBeVisible();
        });

        await test.step('Verify mismatched confirm-password is rejected without submitting', async () => {
            await forgotPasswordPage.fillConfirmPassword(ADMIN_PASSWORD + 'X');
            await forgotPasswordPage.clickUpdatePassword();
            await expect(forgotPasswordPage.getPasswordMismatchError()).toBeVisible();
            await expect(forgotPasswordPage.getNewPasswordInput()).toBeVisible();
        });

        await test.step('Correct the confirm-password to match and submit', async () => {
            await forgotPasswordPage.fillConfirmPassword(ADMIN_PASSWORD);
            await forgotPasswordPage.clickUpdatePassword();
        });

        await test.step('Verify the "Password Reset Successful" confirmation screen is shown', async () => {
            await expect(forgotPasswordPage.getPasswordResetSuccessHeading()).toBeVisible();
        });

        await test.step('Go to Sign In and log in again with the (unchanged) password', async () => {
            await forgotPasswordPage.clickGoToSignIn();
            await expect(page).toHaveURL(/\/login/);
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
        });

        await test.step('Verify login succeeds and lands on the dashboard', async () => {
            const shown = await waitForToastMessage(page, /Login successful/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/dashboard/);
        });
    });

    // ========== TC_NO_0511 =====================
    // TC_NO_0511 = Verify an OTP is invalidated after one successful use
    // Priority   = High
    // =========================================
    test('TC_NO_0511: Verify an OTP is invalidated after one successful use', async () => {
        test.setTimeout(150000);

        await withOtpLock(async () => {
            let otp: string | null = null;

            await test.step('Complete the flow once with a real OTP and reach the Set New Password screen', async () => {
                const sinceDate = new Date();
                await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
                await expect(forgotPasswordPage.getResendOtpText()).toBeVisible();

                otp = await fetchLatestOtp(sinceDate, 60000);
                expect(otp).not.toBeNull();
                await forgotPasswordPage.submitOtp(otp!);
                await expect(forgotPasswordPage.getNewPasswordInput()).toBeVisible();
            });

            await test.step('Start a fresh forgot-password flow and reach the OTP screen again', async () => {
                await forgotPasswordPage.goto();
                await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
                await expect(forgotPasswordPage.getResendOtpText()).toBeVisible();
            });

            await test.step('Reuse the already-consumed OTP and verify it is rejected', async () => {
                await forgotPasswordPage.submitOtp(otp!);
                await expect(forgotPasswordPage.getOtpErrorText()).toBeVisible();
                await expect(forgotPasswordPage.getNewPasswordInput()).not.toBeVisible();
            });
        });
    });

    // ========== TC_NO_0512 =====================
    // TC_NO_0512 = Verify a password reset OTP email is actually sent with valid data
    // Priority   = High
    // =========================================
    test('TC_NO_0512: Verify a password reset OTP email is actually sent with valid data', async () => {
        test.setTimeout(90000);

        await withOtpLock(async () => {
            const sinceDate = new Date();

            await test.step('Submit valid username and property code, then confirm the email', async () => {
                await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
            });

            await test.step('Verify a real OTP email actually arrives in the mailbox', async () => {
                const otp = await fetchLatestOtp(sinceDate, 60000);
                expect(otp).not.toBeNull();
                expect(otp).toMatch(/^\d{4,8}$/);
            });
        });
    });

    // ========== TC_NO_0539 =====================
    // TC_NO_0539 = Verify whether the password policy blocks reusing the immediate previous
    // password, or a password that contains the username
    // Priority   = Medium
    // =========================================
    // NOTE: as of this writing, NEITHER protection exists. Every other test in this file that
    // resets the password (e.g. TC_NO_0493, TC_NO_0511, TC_NO_0513) sets it back to "Admin@123"
    // for username "admin" — a value that is both the account's current password AND contains
    // the username — and it has always been accepted. This test makes that finding explicit
    // rather than leaving it as an unstated assumption other tests quietly depend on.
    test('TC_NO_0539: Verify whether the password policy blocks reusing the immediate previous password or a password containing the username', async () => {
        test.setTimeout(90000);

        await withOtpLock(async () => {
            const sinceDate = new Date();

            await test.step('Request a reset and reach the Set New Password screen with a real OTP', async () => {
                await forgotPasswordPage.submit(ADMIN_USERNAME, ADMIN_PROPERTY_CODE);
                await forgotPasswordPage.fillEmailConfirmation(OTP_EMAIL);
                await forgotPasswordPage.clickVerifyAndContinue();
                const otp = await fetchLatestOtp(sinceDate, 60000);
                expect(otp).not.toBeNull();
                await forgotPasswordPage.submitOtp(otp!);
                // A longer, explicit timeout here: the verify-OTP API call can be slow
                // under parallel load, and the default 10s assertion timeout has been
                // seen to misread a slow-but-successful call as a failure.
                await expect(forgotPasswordPage.getNewPasswordInput()).toBeVisible({ timeout: 20000 });
            });

            await test.step('Set the new password to the current one, which also contains the username ("admin" is in "Admin@123")', async () => {
                await forgotPasswordPage.setNewPassword(ADMIN_PASSWORD, ADMIN_PASSWORD);
            });

            await test.step('Verify it is accepted rather than rejected for reuse or containing the username', async () => {
                await expect(forgotPasswordPage.getPasswordResetSuccessHeading()).toBeVisible();
            });
        });
    });
});

});
