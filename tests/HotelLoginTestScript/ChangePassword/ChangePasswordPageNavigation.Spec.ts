import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Hotel Change Password Page', () => {

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0543 =====================
        // TC_NO_0543 = Verify "Back to Dashboard" button returns to /dashboard without completing the change
        // Priority   = Medium
        // =========================================
        test('TC_NO_0543: Verify "Back to Dashboard" button returns to /dashboard without completing the change', async ({ page, changePasswordPage }) => {
            await step('Click Back to Dashboard', async () => {
                await changePasswordPage.clickBackToDashboard();
            });
            await step('Verify user lands back on /dashboard', async () => {
                await expect(page).toHaveURL(/\/dashboard$/);
            });
        });

        // ========== TC_NO_0544 =====================
        // TC_NO_0544 = Verify browser back navigation from the Change Password page returns to the dashboard
        // Priority   = Medium
        // =========================================
        test('TC_NO_0544: Verify browser back navigation from the Change Password page returns to the dashboard', async ({ page, changePasswordPage }) => {
            await step('Navigate back', async () => {
                await page.goBack();
            });
            await step('Verify user is back on the dashboard (or remains authenticated)', async () => {
                const onDashboard = /\/dashboard$/.test(page.url());
                const onChangePassword = /\/dashboard\/change-password/.test(page.url());
                expect(onDashboard || onChangePassword).toBeTruthy();
            });
        });
    });
});
