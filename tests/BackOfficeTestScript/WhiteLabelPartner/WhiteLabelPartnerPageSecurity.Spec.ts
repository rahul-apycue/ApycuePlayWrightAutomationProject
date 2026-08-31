import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('White Label Partner Page', () => {

test.describe('White Label Partner - Security Tests', () => {

    // ========== TC_NO_0179 =====================
    // TC_NO_0179 = Verify restricted user CAN access White Label Partner page
    // Priority   = High
    // =========================================
    test('TC_NO_0179: Verify restricted user CAN access White Label Partner page', async ({ restrictedPage, dashboardPage }) => {
        await step('Verify White Label Partner menu is visible for restricted user', async () => {
            await expect(dashboardPage.getWhiteLabelPartnerMenu()).toBeVisible();
        });
        await step('Click White Label Partner menu', async () => {
            await dashboardPage.getWhiteLabelPartnerMenu().click();
        });
        await step('Verify restricted user can access the page', async () => {
            await expect(restrictedPage).toHaveURL(/\/backoffice\/white-label/);
        });
    });

    // ========== TC_NO_0180 =====================
    // TC_NO_0180 = Verify unauthenticated user cannot access White Label Partner via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0180: Verify unauthenticated user cannot access White Label Partner via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await step('Navigate directly to /backoffice/white-label without login', async () => {
            await newPage.goto('/backoffice/white-label-partner');
        });
        await step('Verify unauthenticated user cannot access White Label Partner experience', async () => {
            const redirectedToLogin = /\/login/.test(newPage.url());
            const has404 = await newPage.getByText(/404|Page Not Found/i).isVisible().catch(() => false);
            const hasProtectedHeading = await newPage.getByRole('heading', { name: /Manage White Labels|White Label Partner/i }).isVisible().catch(() => false);
            expect(redirectedToLogin || has404 || !hasProtectedHeading).toBeTruthy();
        });

        await context.close();
    });
});

});
