import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Hotel Website Builder Page', () => {

    test.describe('Security Tests', () => {

        // ========== TC_NO_0700 =====================
        // TC_NO_0700 = Verify unauthenticated direct access to /website/builder redirects to login
        // Priority   = High
        // =========================================
        test('TC_NO_0700: Verify unauthenticated direct access to /website/builder redirects to login', async ({ browser }) => {
            const context = await browser.newContext();
            const newPage = await context.newPage();

            await step('Navigate directly to /website/builder without logging in', async () => {
                await newPage.goto('/website/builder');
            });
            await step('Verify the user is redirected to login and not shown the builder page', async () => {
                await expect(newPage).not.toHaveURL(/\/website\/builder/);
                await expect(newPage).toHaveURL(/\/login/);
            });

            await context.close();
        });
    });

});
