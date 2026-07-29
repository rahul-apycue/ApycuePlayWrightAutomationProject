import { test, expect } from '@playwright/test';

test.describe('Hotel Blog Page', () => {

    test.describe('Security Tests', () => {

        // ========== TC_NO_0711 =====================
        // TC_NO_0711 = Verify unauthenticated direct access to /website/blog redirects to login
        // Priority   = High
        // =========================================
        test('TC_NO_0711: Verify unauthenticated direct access to /website/blog redirects to login', async ({ browser }) => {
            const context = await browser.newContext();
            const newPage = await context.newPage();

            await test.step('Navigate directly to /website/blog without logging in', async () => {
                await newPage.goto('/website/blog');
            });
            await test.step('Verify the user is redirected to login and not shown the blog page', async () => {
                await expect(newPage).not.toHaveURL(/\/website\/blog/);
                await expect(newPage).toHaveURL(/\/login/);
            });

            await context.close();
        });
    });

});
