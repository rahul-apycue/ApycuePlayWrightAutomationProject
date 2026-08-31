import { test, expect } from '../shared/fixtures';
import { waitForToastMessage } from '../shared/hotel-test-utils';
import { CREDENTIALS } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { username: ADMIN_USERNAME, propertyCode: ADMIN_PROPERTY_CODE } = CREDENTIALS.admin;
const { propertyCode: DEACTIVATED_ADMIN_PROPERTY_CODE } = CREDENTIALS.deactivatedAdmin;
const { username: DEACTIVATED_USER_USERNAME, propertyCode: DEACTIVATED_USER_PROPERTY_CODE } = CREDENTIALS.deactivatedUser;

test.describe('Hotel Forgot Password Page', () => {

test.beforeEach(async ({ forgotPasswordPage }) => {
    await step('Navigate to Forgot Password page', async () => {
        await forgotPasswordPage.goto();
    });
});

test.describe('Security Tests', () => {

    // ========== TC_NO_0471 =====================
    // TC_NO_0471 = Verify invalid username and invalid property code return an identical generic error (no enumeration)
    // Priority   = High
    // =========================================
    test('TC_NO_0471: Verify invalid username and invalid property code return an identical generic error (no enumeration)', async ({ forgotPasswordPage, page }) => {
        const capturedMessages: string[] = [];

        const captureMessage = async () => {
            const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
            await toast.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
            const text = await toast.textContent().catch(() => '');
            capturedMessages.push((text ?? '').trim());
        };

        await step('Submit non-existent username with valid property code', async () => {
            await forgotPasswordPage.submit('nonexistentuser12345', ADMIN_PROPERTY_CODE);
            await captureMessage();
        });

        await step('Submit valid username with non-existent property code', async () => {
            await forgotPasswordPage.goto();
            await forgotPasswordPage.submit(ADMIN_USERNAME, '99999999');
            await captureMessage();
        });

        await step('Verify both failure messages are identical (no field-specific leakage)', async () => {
            expect(capturedMessages.length).toBe(2);
            expect(capturedMessages[0]).toBe(capturedMessages[1]);
        });
    });

    // ========== TC_NO_0472 =====================
    // TC_NO_0472 = Verify a deactivated hotel's property code does not leak hotel-deactivated status on forgot-password
    // Priority   = High
    // =========================================
    test('TC_NO_0472: Verify a deactivated hotel\'s property code does not leak hotel-deactivated status on forgot-password', async ({ forgotPasswordPage, page }) => {
        await step('Submit admin username with deactivated hotel property code', async () => {
            await forgotPasswordPage.submit(ADMIN_USERNAME, DEACTIVATED_ADMIN_PROPERTY_CODE);
        });
        await step('Verify message is the generic invalid-credentials message, not a hotel-deactivated message', async () => {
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
    test('TC_NO_0473: Verify unauthenticated users can access the forgot-password page without being redirected', async ({ forgotPasswordPage, page }) => {
        await step('Verify page loads directly without redirecting to a login/auth wall', async () => {
            await expect(page).toHaveURL(/\/forgot-password/);
            await expect(forgotPasswordPage.pageHeading).toBeVisible();
        });
    });

    // ========== TC_NO_0474 =====================
    // TC_NO_0474 = Verify SQL injection strings in username field are handled safely
    // Priority   = High
    // =========================================
    test('TC_NO_0474: Verify SQL injection strings in username field are handled safely', async ({ forgotPasswordPage, page }) => {
        await step('Enter SQL injection payload in username field and submit', async () => {
            await forgotPasswordPage.submit(`' OR '1'='1`, ADMIN_PROPERTY_CODE);
        });
        await step('Verify verification fails safely and user stays on forgot-password page', async () => {
            const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0475 =====================
    // TC_NO_0475 = Verify XSS script strings in username field are handled safely without executing
    // Priority   = High
    // =========================================
    test('TC_NO_0475: Verify XSS script strings in username field are handled safely without executing', async ({ forgotPasswordPage, page }) => {
        let dialogAppeared = false;
        page.on('dialog', async (dialog) => {
            dialogAppeared = true;
            await dialog.dismiss();
        });

        await step('Enter XSS payload in username field and submit', async () => {
            await forgotPasswordPage.submit('<script>alert(1)</script>', ADMIN_PROPERTY_CODE);
            // eslint-disable-next-line playwright/no-wait-for-timeout -- deliberate: proving a negative (dialog did not fire)
            await page.waitForTimeout(2000);
        });
        await step('Verify no JS alert dialog was triggered and page remains stable', async () => {
            expect(dialogAppeared).toBeFalsy();
            await expect(forgotPasswordPage.verifyButton).toBeVisible();
        });
    });

    // ========== TC_NO_0476 =====================
    // TC_NO_0476 = Verify whitespace-only username is rejected with the generic verification-failed message
    // Priority   = Medium
    // =========================================
    test('TC_NO_0476: Verify whitespace-only username is rejected with the generic verification-failed message', async ({ forgotPasswordPage, page }) => {
        await step('Submit a whitespace-only username with a valid property code', async () => {
            await forgotPasswordPage.submit('   ', ADMIN_PROPERTY_CODE);
        });
        await step('Verify generic verification-failed message is shown', async () => {
            const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
            expect(shown).toBeTruthy();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });

    // ========== TC_NO_0514 =====================
    // TC_NO_0514 = Verify a deactivated user cannot use the Forgot Password feature
    // Priority   = High
    // =========================================
    test('TC_NO_0514: Verify a deactivated user cannot use the Forgot Password feature', async ({ forgotPasswordPage, page }) => {
        await step('Submit the deactivated user\'s username and property code', async () => {
            await forgotPasswordPage.submit(DEACTIVATED_USER_USERNAME, DEACTIVATED_USER_PROPERTY_CODE);
        });
        await step('Verify the generic verification-failed message is shown (no deactivation-status leak) and the email confirmation step is never reached', async () => {
            const shown = await waitForToastMessage(page, /Verification failed|Invalid username or hotel code/i);
            expect(shown).toBeTruthy();
            await expect(forgotPasswordPage.emailConfirmInput).not.toBeVisible();
            await expect(page).toHaveURL(/\/forgot-password/);
        });
    });
});

});
