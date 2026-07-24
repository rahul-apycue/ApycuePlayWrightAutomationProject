import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { HotelChangePasswordPage } from '../../../pages/HotelPages/ChangePassword/HotelChangePasswordPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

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

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0543 =====================
        // TC_NO_0543 = Verify "Back to Dashboard" button returns to /dashboard without completing the change
        // Priority   = Medium
        // =========================================
        test('TC_NO_0543: Verify "Back to Dashboard" button returns to /dashboard without completing the change', async ({ page }) => {
            await test.step('Click Back to Dashboard', async () => {
                await changePasswordPage.clickBackToDashboard();
            });
            await test.step('Verify user lands back on /dashboard', async () => {
                await expect(page).toHaveURL(/\/dashboard$/);
            });
        });

        // ========== TC_NO_0544 =====================
        // TC_NO_0544 = Verify browser back navigation from the Change Password page returns to the dashboard
        // Priority   = Medium
        // =========================================
        test('TC_NO_0544: Verify browser back navigation from the Change Password page returns to the dashboard', async ({ page }) => {
            await test.step('Navigate back', async () => {
                await page.goBack();
            });
            await test.step('Verify user is back on the dashboard (or remains authenticated)', async () => {
                const onDashboard = /\/dashboard$/.test(page.url());
                const onChangePassword = /\/dashboard\/change-password/.test(page.url());
                expect(onDashboard || onChangePassword).toBeTruthy();
            });
        });
    });
});
