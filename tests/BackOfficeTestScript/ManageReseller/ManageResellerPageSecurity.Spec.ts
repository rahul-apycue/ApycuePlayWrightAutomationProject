import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Manage Reseller Page', () => {

test.describe('Manage Reseller - Security Tests', () => {

    // ========== TC_NO_0171 =====================
    // TC_NO_0171 = Verify restricted user cannot access Manage Reseller via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0171: Verify restricted user cannot access Manage Reseller via direct URL', async ({ restrictedPage }) => {
        await step('Try to navigate to /backoffice/manage-resellers directly', async () => {
            await restrictedPage.goto('/backoffice/manage-resellers');
        });
        await step('Verify access is denied or redirected', async () => {
            await expect(restrictedPage).not.toHaveURL(/\/backoffice\/manage-resellers$/);
        });
    });

    // ========== TC_NO_0172 =====================
    // TC_NO_0172 = Verify unauthenticated user cannot access Manage Reseller via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0172: Verify unauthenticated user cannot access Manage Reseller via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await step('Navigate directly to /backoffice/manage-resellers without login', async () => {
            await newPage.goto('/backoffice/manage-resellers');
        });
        await step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/manage-resellers/);
        });

        await context.close();
    });
});

});
