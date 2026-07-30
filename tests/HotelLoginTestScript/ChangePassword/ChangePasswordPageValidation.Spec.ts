import { test, expect } from '../shared/fixtures';
import { HotelChangePasswordPage } from '../../../pages/HotelPages/ChangePassword/HotelChangePasswordPage';
import { fetchLatestOtp } from '../shared/otp-utils';
import { withOtpLock } from '../shared/otp-mutex';
import { CREDENTIALS, OTP_EMAIL } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { username: ADMIN_USERNAME, propertyCode: ADMIN_PROPERTY_CODE } = CREDENTIALS.admin;

/** Reaches the Set New Password screen with a real OTP, starting from the Change Password step-1 form. */
async function reachSetNewPasswordScreen(changePasswordPage: HotelChangePasswordPage) {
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
}

test.describe('Hotel Change Password Page', () => {

    test.describe('Validation Tests', () => {

        // ========== TC_NO_0549 =====================
        // TC_NO_0549 = Verify username field shows required error when left empty
        // Priority   = High
        // =========================================
        test('TC_NO_0549: Verify username field shows required error when left empty', async ({ page, changePasswordPage }) => {
            await step('Fill property code, leave username empty, and submit', async () => {
                await changePasswordPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
                await changePasswordPage.clickVerify();
            });
            await step('Verify "Username is required" inline error is shown and page does not navigate', async () => {
                await expect(changePasswordPage.getUsernameRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/dashboard\/change-password/);
            });
        });

        // ========== TC_NO_0550 =====================
        // TC_NO_0550 = Verify property code field shows required error when left empty
        // Priority   = High
        // =========================================
        test('TC_NO_0550: Verify property code field shows required error when left empty', async ({ page, changePasswordPage }) => {
            await step('Fill username, leave property code empty, and submit', async () => {
                await changePasswordPage.fillUsername(ADMIN_USERNAME);
                await changePasswordPage.clickVerify();
            });
            await step('Verify "Property code is required" inline error is shown and page does not navigate', async () => {
                await expect(changePasswordPage.getPropertyCodeRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/dashboard\/change-password/);
            });
        });

        // ========== TC_NO_0551 =====================
        // TC_NO_0551 = Verify both inline validation errors appear together when submitting an empty form
        // Priority   = High
        // =========================================
        test('TC_NO_0551: Verify both inline validation errors appear together when submitting an empty form', async ({ page, changePasswordPage }) => {
            await step('Submit the form with all fields empty', async () => {
                await changePasswordPage.clickVerify();
            });
            await step('Verify both inline errors are shown', async () => {
                await expect(changePasswordPage.getUsernameRequiredError()).toBeVisible();
                await expect(changePasswordPage.getPropertyCodeRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/dashboard\/change-password/);
            });
        });

        // ========== TC_NO_0593 =====================
        // TC_NO_0593 = Verify Update Password submission is blocked when any individual password
        // policy requirement is unmet (length, number, uppercase, lowercase)
        // Priority   = High
        // Mirrors ForgotPassword TC_NO_0591 for the authenticated Change Password flow — never
        // covered here before. Never submits a real password change, so no restoration needed.
        // =========================================
        test('TC_NO_0593: Verify Update Password submission is blocked when any individual policy requirement is unmet', async ({ page, changePasswordPage }) => {
            test.setTimeout(120000);

            await step('Reach the Set New Password screen with a real OTP', async () => {
                await reachSetNewPasswordScreen(changePasswordPage);
            });

            const cases: Array<{ label: string; password: string; unmet: () => import('@playwright/test').Locator }> = [
                { label: 'shorter than 8 characters', password: 'Ab1defg', unmet: () => changePasswordPage.getLengthRequirement() },
                { label: 'missing a number', password: 'Abcdefgh', unmet: () => changePasswordPage.getNumberRequirement() },
                { label: 'missing an uppercase letter', password: 'abcdefg1', unmet: () => changePasswordPage.getUppercaseRequirement() },
                { label: 'missing a lowercase letter', password: 'ABCDEFG1', unmet: () => changePasswordPage.getLowercaseRequirement() },
            ];

            for (const c of cases) {
                await step(`Password ${c.label} is rejected on submit`, async () => {
                    await changePasswordPage.fillNewPassword(c.password);
                    await changePasswordPage.fillConfirmPassword(c.password);
                    expect(await changePasswordPage.isRequirementMet(c.unmet())).toBe(false);

                    await changePasswordPage.clickUpdatePassword();
                    await page.waitForTimeout(1200);
                    await expect(changePasswordPage.getNewPasswordInput()).toBeVisible();
                    await expect(changePasswordPage.getPasswordChangedSuccessHeading()).not.toBeVisible();
                });
            }
        });

        // ========== TC_NO_0594 =====================
        // TC_NO_0594 = Verify Update Password submission is blocked when New Password and
        // Confirm Password do not match
        // Priority   = High
        // Unlike ForgotPassword (TC_NO_0493 already covers mismatch there), this scenario was
        // never exercised for Change Password. Never completes a real password change — the
        // mismatch is asserted and the test ends there, so no restoration needed.
        // =========================================
        test('TC_NO_0594: Verify Update Password submission is blocked when the passwords do not match', async ({ changePasswordPage }) => {
            test.setTimeout(120000);

            await step('Reach the Set New Password screen with a real OTP', async () => {
                await reachSetNewPasswordScreen(changePasswordPage);
            });

            await step('Enter two different valid-looking passwords and submit', async () => {
                await changePasswordPage.fillNewPassword('StrongPass1');
                await changePasswordPage.fillConfirmPassword('StrongPass2');
                await changePasswordPage.clickUpdatePassword();
            });

            await step('Verify the mismatch error is shown and the change is not applied', async () => {
                await expect(changePasswordPage.getPasswordMismatchError()).toBeVisible();
                await expect(changePasswordPage.getNewPasswordInput()).toBeVisible();
                await expect(changePasswordPage.getPasswordChangedSuccessHeading()).not.toBeVisible();
            });
        });
    });
});
