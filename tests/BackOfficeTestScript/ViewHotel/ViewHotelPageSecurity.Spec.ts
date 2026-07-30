import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('View Hotel Page', () => {

test.describe('View Hotel - Security Tests', () => {

    // ========== TC_NO_0187 =====================
    // TC_NO_0187 = Verify restricted user CAN access View Hotel page
    // Priority   = High
    // =========================================
    test('TC_NO_0187: Verify restricted user CAN access View Hotel page', async ({ restrictedPage, dashboardPage }) => {
        await step('Verify View Hotel menu is visible for restricted user', async () => {
            await expect(dashboardPage.getViewHotelMenu()).toBeVisible();
        });
        await step('Click View Hotel menu', async () => {
            await dashboardPage.getViewHotelMenu().click();
        });
        await step('Verify restricted user can access the page', async () => {
            await expect(restrictedPage).toHaveURL(/\/backoffice\/view-hotel/);
        });
    });

    // ========== TC_NO_0188 =====================
    // TC_NO_0188 = Verify unauthenticated user cannot access View Hotel via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0188: Verify unauthenticated user cannot access View Hotel via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await step('Navigate directly to /backoffice/view-hotel without login', async () => {
            await newPage.goto('/backoffice/view-hotel');
        });
        await step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/view-hotel/);
        });

        await context.close();
    });
});

});
