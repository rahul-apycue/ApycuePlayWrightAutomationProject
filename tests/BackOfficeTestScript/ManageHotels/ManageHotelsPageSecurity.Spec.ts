import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Manage Hotels Page', () => {

test.describe('Manage Hotels - Security Tests', () => {

    // ========== TC_NO_0586 =====================
    // TC_NO_0586 = Verify restricted user CAN access Manage Hotels page
    // Priority   = High
    // Per TC_NO_0049 (Dashboard), the "Manage Hotels" menu is one of the ones a restricted
    // user IS permitted to see — unlike Manage Reseller / User Management, which are admin-only.
    // =========================================
    test('TC_NO_0586: Verify restricted user CAN access Manage Hotels page', async ({ page, restrictedPage, dashboardPage }) => {
        await step('Verify Manage Hotels menu is visible for restricted user', async () => {
            await expect(dashboardPage.getManageHotelsMenu()).toBeVisible();
        });
        await step('Click Manage Hotels menu', async () => {
            await dashboardPage.getManageHotelsMenu().click();
        });
        await step('Verify restricted user can access the page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        });
    });

    // ========== TC_NO_0156 =====================
    // TC_NO_0156 = Verify unauthenticated user cannot access Manage Hotels via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0156: Verify unauthenticated user cannot access Manage Hotels via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await step('Navigate directly to /backoffice/manage-hotels without login', async () => {
            await newPage.goto('/backoffice/manage-hotels');
        });
        await step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/manage-hotels/);
        });

        await context.close();
    });
});

});
