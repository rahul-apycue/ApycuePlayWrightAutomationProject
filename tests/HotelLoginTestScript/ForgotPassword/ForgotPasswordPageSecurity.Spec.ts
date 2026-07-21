import { test, expect } from '@playwright/test';
import { HotelForgotPasswordPage } from '../../../pages/HotelPages/ForgotPassword/HotelForgotPasswordPage';
import { waitForToastMessage } from '../shared/hotel-test-utils';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;
const DEACTIVATED_ADMIN_PROPERTY_CODE = process.env.HOTEL_DEACTIVATED_ADMIN_PROPERTY_CODE!;
const DEACTIVATED_USER_USERNAME = process.env.HOTEL_DEACTIVATED_USER_USERNAME!;
const DEACTIVATED_USER_PROPERTY_CODE = process.env.HOTEL_DEACTIVATED_USER_PROPERTY_CODE!;

test.describe('Hotel Forgot Password Page', () => {

let forgotPasswordPage: HotelForgotPasswordPage;

test.beforeEach(async ({ page }) => {
    forgotPasswordPage = new HotelForgotPasswordPage(page);
    await test.step('Navigate to Forgot Password page', async () => {
        await forgotPasswordPage.goto();
    });
});

test.describe('Security Tests', () => {

    // ========== TC_NO_0471 =====================
    // TC_NO_0471 = Verify invalid username and invalid property code return an identical generic error (no enumeration)
    // Priority   = High
    // =========================================
    test('TC_NO_0471: Verify invalid username and invalid property code return an identical generic error (no enumeration)', async ({ page }) => {
        const capturedMessages: string[] = [];

        const captureMessage = async () => {
            const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
            await toast.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
            const text = await toast.textContent().catch(() => '');
            capturedMessages.push((text ?? '').trim());
        };

        await test.step('Submit non-existent username with valid property code', async () => {
            await forgotPasswordPage.submit('nonexistentuser12345', ADMIN_PROPERTY_CODE);
            await captureMessage();
        });

        await test.step('Submit valid username with non-existent property code', async () => {
            await forgotPasswordPage.goto();
            await forgotPasswordPage.submit(ADMIN_USERNAME, '99999999');
            await captureMessage();
        });

        await test.step('Verify both failure messages are identical (no field-specific leakage)', async () => {
            expect(capturedMessages.length).toBe(2);
            expect(capturedMessages[0]).toBe(capturedMessages[1]);
        });
    });

    // ========== TC_NO_0472 =====================
    // TC_NO_0472 = Verify a deactivated hotel's property code does not leak hotel-deactivated status on forgot-password
    // Priority   = High
    // =========================================
    test('TC_NO_0472: Verify a deactivated hotel\'s property code does not leak hotel-deactivated status on forgot-password', async ({ page }) => {
        await test.step('Submit admin username with deactivated hotel property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, DEACTIVATED_ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify message is the generic invalid-credentials message, not a hotel-deactivated message', async () => {
            const genericShown = await waitForToastMessage(page, /Invalid username or hotel code/i);
            expect(genericShown).toBeTruthy();

            const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
            const text = (await toast.textContent().catch(() => '')) ?? '';
            expect(text).not.toMatch(/deactivated/i);
        });
    });

    // ========== TC_NO_0473 =====================
    // TC_NO_0473 = Verify unauthenticated users can access the forgot-password page without being redirected
    // Priority   = Medium
    // =========================================
    test('TC_NO_0473: Verify unauthenticated users can access the forgot-password page without being redirected', async ({ page }) => {
        await test.step('Verify page loads directly without redirecting to a login/auth wall', async () => {
            await expect(page).toHaveURL(/\/forgot-password/);
            await expect(forgotPasswordPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0474 =====================
    // TC_NO_0474 = Verify SQL injection strings in username field are handled safely
    // Priority   = High
    // =========================================
    test('TC_NO_0474: Verify SQL injection strings in username field are handled safely', async ({ page }) => {
        await test.step('Enter SQL injection payload in username field and submit', async () => {
            await forgotPasswordPage.submit(`' OR '1'='1`, ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify verification fails safely and user stays on forgot-password page', async () => {
            const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0475 =====================
    // TC_NO_0475 = Verify XSS script strings in username field are handled safely without executing
    // Priority   = High
    // =========================================
    test('TC_NO_0475: Verify XSS script strings in username field are handled safely without executing', async ({ page }) => {
        let dialogAppeared = false;
        page.on('dialog', async (dialog) => {
            dialogAppeared = true;
            await dialog.dismiss();
        });

        await test.step('Enter XSS payload in username field and submit', async () => {
            await forgotPasswordPage.submit('<script>alert(1)</script>', ADMIN_PROPERTY_CODE);
            await page.waitForTimeout(2000);
        });
        await test.step('Verify no JS alert dialog was triggered and page remains stable', async () => {
            expect(dialogAppeared).toBeFalsy();
            await expect(forgotPasswordPage.getVerifyButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0476 =====================
    // TC_NO_0476 = Verify whitespace-only username is rejected with the generic verification-failed message
    // Priority   = Medium
    // =========================================
    test('TC_NO_0476: Verify whitespace-only username is rejected with the generic verification-failed message', async ({ page }) => {
        await test.step('Submit a whitespace-only username with a valid property code', async () => {
            await forgotPasswordPage.submit('   ', ADMIN_PROPERTY_CODE);
        });
        await test.step('Verify generic verification-failed message is shown', async () => {
            const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0514 =====================
    // TC_NO_0514 = Verify a deactivated user cannot use the Forgot Password feature
    // Priority   = High
    // =========================================
    test('TC_NO_0514: Verify a deactivated user cannot use the Forgot Password feature', async ({ page }) => {
        await test.step('Submit the deactivated user\'s username and property code', async () => {
            await forgotPasswordPage.submit(DEACTIVATED_USER_USERNAME, DEACTIVATED_USER_PROPERTY_CODE);
        });
        await test.step('Verify the generic verification-failed message is shown (no deactivation-status leak) and the email confirmation step is never reached', async () => {
            const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
            expect(shown).toBeTruthy();
            await expect(forgotPasswordPage.getEmailConfirmInput()).not.toBeVisible();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });
});

});
