import { test, expect } from '../shared/fixtures';
import { ManageMediaPage } from '../../../pages/BackOfficePages/ManageMedia/ManageMediaPage';
import { step } from '../../shared/step-logger';

test.describe('Manage Media Page', () => {

test.describe('Manage Media - Security Tests', () => {

    // ========== TC_NO_0195 =====================
    // TC_NO_0195 = Verify restricted user CAN access Manage Media page
    // Priority   = High
    // =========================================
    test('TC_NO_0195: Verify restricted user CAN access Manage Media page', async ({ restrictedPage, dashboardPage }) => {
        await step('Verify Manage Media menu is visible for restricted user', async () => {
            await expect(dashboardPage.getManageMediaMenu()).toBeVisible();
        });
        await step('Click Manage Media menu', async () => {
            await dashboardPage.getManageMediaMenu().click();
        });
        await step('Verify restricted user can access the page', async () => {
            await expect(restrictedPage).toHaveURL(/\/backoffice\/manage-media/);
            const manageMediaPage = new ManageMediaPage(restrictedPage);
            await manageMediaPage.waitForPageContent(25000);
        });
    });

    // ========== TC_NO_0196 =====================
    // TC_NO_0196 = Verify unauthenticated user cannot access Manage Media via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0196: Verify unauthenticated user cannot access Manage Media via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await step('Navigate directly to /backoffice/manage-media without login', async () => {
            await newPage.goto('/backoffice/manage-media');
        });
        await step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/manage-media/);
        });

        await context.close();
    });
});

});
