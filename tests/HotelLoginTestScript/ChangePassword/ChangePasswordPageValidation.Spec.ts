import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { HotelChangePasswordPage } from '../../../pages/HotelPages/ChangePassword/HotelChangePasswordPage';
import { fetchLatestOtp } from '../shared/otp-utils';
import { withOtpLock } from '../shared/otp-mutex';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;
const OTP_EMAIL = process.env.HOTEL_OTP_EMAIL!;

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

    let loginPage: HotelLoginPage;
    let dashboardPage: HotelDashboardPage;
    let changePasswordPage: HotelChangePasswordPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new HotelLoginPage(page);
        dashboardPage = new HotelDashboardPage(page);
        changePasswordPage = new HotelChangePasswordPage(page);
        await test.step('Login and open Change Password', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
            await dashboardPage.openChangePassword();
            await expect(page).toHaveURL(/\/dashboard\/change-password/);
        });
    });

    test.describe('Validation Tests', () => {

        // ========== TC_NO_0549 =====================
        // TC_NO_0549 = Verify username field shows required error when left empty
        // Priority   = High
        // =========================================
        test('TC_NO_0549: Verify username field shows required error when left empty', async ({ page }) => {
            await test.step('Fill property code, leave username empty, and submit', async () => {
                await changePasswordPage.fillPropertyCode(ADMIN_PROPERTY_CODE);
                await changePasswordPage.clickVerify();
            });
            await test.step('Verify "Username is required" inline error is shown and page does not navigate', async () => {
                await expect(changePasswordPage.getUsernameRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/dashboard\/change-password/);
            });
        });

        // ========== TC_NO_0550 =====================
        // TC_NO_0550 = Verify property code field shows required error when left empty
        // Priority   = High
        // =========================================
        test('TC_NO_0550: Verify property code field shows required error when left empty', async ({ page }) => {
            await test.step('Fill username, leave property code empty, and submit', async () => {
                await changePasswordPage.fillUsername(ADMIN_USERNAME);
                await changePasswordPage.clickVerify();
            });
            await test.step('Verify "Property code is required" inline error is shown and page does not navigate', async () => {
                await expect(changePasswordPage.getPropertyCodeRequiredError()).toBeVisible();
                await expect(page).toHaveURL(/\/dashboard\/change-password/);
            });
        });

        // ========== TC_NO_0551 =====================
        // TC_NO_0551 = Verify both inline validation errors appear together when submitting an empty form
        // Priority   = High
        // =========================================
        test('TC_NO_0551: Verify both inline validation errors appear together when submitting an empty form', async ({ page }) => {
            await test.step('Submit the form with all fields empty', async () => {
                await changePasswordPage.clickVerify();
            });
            await test.step('Verify both inline errors are shown', async () => {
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
        test('TC_NO_0593: Verify Update Password submission is blocked when any individual policy requirement is unmet', async ({ page }) => {
            test.setTimeout(120000);

            await test.step('Reach the Set New Password screen with a real OTP', async () => {
                await reachSetNewPasswordScreen(changePasswordPage);
            });

            const cases: Array<{ label: string; password: string; unmet: () => import('@playwright/test').Locator }> = [
                { label: 'shorter than 8 characters', password: 'Ab1defg', unmet: () => changePasswordPage.getLengthRequirement() },
                { label: 'missing a number', password: 'Abcdefgh', unmet: () => changePasswordPage.getNumberRequirement() },
                { label: 'missing an uppercase letter', password: 'abcdefg1', unmet: () => changePasswordPage.getUppercaseRequirement() },
                { label: 'missing a lowercase letter', password: 'ABCDEFG1', unmet: () => changePasswordPage.getLowercaseRequirement() },
            ];

            for (const c of cases) {
                await test.step(`Password ${c.label} is rejected on submit`, async () => {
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
        test('TC_NO_0594: Verify Update Password submission is blocked when the passwords do not match', async ({ page }) => {
            test.setTimeout(120000);

            await test.step('Reach the Set New Password screen with a real OTP', async () => {
                await reachSetNewPasswordScreen(changePasswordPage);
            });

            await test.step('Enter two different valid-looking passwords and submit', async () => {
                await changePasswordPage.fillNewPassword('StrongPass1');
                await changePasswordPage.fillConfirmPassword('StrongPass2');
                await changePasswordPage.clickUpdatePassword();
            });

            await test.step('Verify the mismatch error is shown and the change is not applied', async () => {
                await expect(changePasswordPage.getPasswordMismatchError()).toBeVisible();
                await expect(changePasswordPage.getNewPasswordInput()).toBeVisible();
                await expect(changePasswordPage.getPasswordChangedSuccessHeading()).not.toBeVisible();
            });
        });
    });
});
