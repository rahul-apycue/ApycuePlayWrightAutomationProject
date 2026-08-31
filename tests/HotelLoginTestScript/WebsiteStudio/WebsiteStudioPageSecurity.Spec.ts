import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Hotel Website Studio Page', () => {

    test.describe('Security Tests', () => {

        // ========== TC_NO_0685 =====================
        // TC_NO_0685 = Verify unauthenticated direct access to /website/studio redirects to login
        // Priority   = High
        // =========================================
        test('TC_NO_0685: Verify unauthenticated direct access to /website/studio redirects to login', async ({ browser }) => {
            const context = await browser.newContext();
            const newPage = await context.newPage();

            await step('Navigate directly to /website/studio without logging in', async () => {
                await newPage.goto('/website/studio');
            });
            await step('Verify the user is redirected to login and not shown the studio page', async () => {
                await expect(newPage).not.toHaveURL(/\/website\/studio/);
                await expect(newPage).toHaveURL(/\/login/);
            });

            await context.close();
        });
    });

});
