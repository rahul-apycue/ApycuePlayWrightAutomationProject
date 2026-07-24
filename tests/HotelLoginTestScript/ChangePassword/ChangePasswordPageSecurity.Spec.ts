import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { HotelChangePasswordPage } from '../../../pages/HotelPages/ChangePassword/HotelChangePasswordPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Change Password Page', () => {

test.describe('Security Tests', () => {

    // ========== TC_NO_0545 =====================
    // TC_NO_0545 = Verify unauthenticated direct access to /dashboard/change-password redirects to login
    // Priority   = High
    // =========================================
    test('TC_NO_0545: Verify unauthenticated direct access to /dashboard/change-password redirects to login', async ({ page }) => {
        await test.step('Navigate directly to /dashboard/change-password without logging in', async () => {
            await page.goto('/dashboard/change-password');
        });
        await test.step('Verify user is redirected to the login page', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0546 =====================
    // TC_NO_0546 = Verify invalid username/property code combinations on Change Password return a generic error (no enumeration)
    // Priority   = High
    // =========================================
    test('TC_NO_0546: Verify invalid username/property code combinations on Change Password return a generic error (no enumeration)', async ({ page }) => {
        const loginPage = new HotelLoginPage(page);
        const dashboardPage = new HotelDashboardPage(page);
        const changePasswordPage = new HotelChangePasswordPage(page);
        const capturedMessages: string[] = [];

        // Reloading /dashboard/change-password (an authenticated route) between attempts
        // triggers the app's own silent-refresh "Login successful / Welcome back!" toast,
        // same as a real login — so a bare "grab whatever toast is visible" races against
        // it. Poll specifically for the verification-failure wording instead.
        const captureFailureMessage = async () => {
            const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
            const pattern = /Verification failed|Invalid username or hotel code/i;
            const started = Date.now();
            while (Date.now() - started < 20000) {
                const visible = await toast.isVisible().catch(() => false);
                if (visible) {
                    const text = ((await toast.textContent().catch(() => '')) ?? '').trim();
                    if (pattern.test(text)) {
                        capturedMessages.push(text);
                        return;
                    }
                }
                await page.waitForTimeout(250);
            }
            capturedMessages.push('');
        };

        await test.step('Login and open Change Password', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await dashboardPage.openChangePassword();
        });

        await test.step('Submit a non-existent username with a valid property code', async () => {
            await changePasswordPage.submit('nonexistentuser12345', ADMIN_PROPERTY_CODE);
            await captureFailureMessage();
        });

        await test.step('Submit the valid username with a non-existent property code', async () => {
            await changePasswordPage.goto();
            await changePasswordPage.submit(ADMIN_USERNAME, '99999999');
            await captureFailureMessage();
        });

        await test.step('Verify both failure messages are identical (no field-specific leakage)', async () => {
            expect(capturedMessages.length).toBe(2);
            expect(capturedMessages[0]).toBe(capturedMessages[1]);
        });
    });
});

});
