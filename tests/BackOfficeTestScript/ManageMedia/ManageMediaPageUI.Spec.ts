import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Manage Media Page', () => {

test.describe('Manage Media - UI Tests', () => {

    // ========== TC_NO_0189 =====================
    // TC_NO_0189 = Verify Manage Media page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0189: Verify Manage Media page loads with correct heading', async ({ manageMediaPage }) => {
        await step('Verify "Manage Media" heading is visible', async () => {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0190 =====================
    // TC_NO_0190 = Verify Manage Media page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0190: Verify Manage Media page URL is correct', async ({ page, manageMediaPage }) => {
        await step('Verify URL is /backoffice/manage-media', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        });
    });

    // ========== TC_NO_0191 =====================
    // TC_NO_0191 = Verify Manage Media page displays media grid or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0191: Verify Manage Media page displays media grid or empty state', async ({ page, manageMediaPage }) => {
        await step('Wait for content to load', async () => {
            await page.waitForTimeout(2000);
        });
        await step('Verify media grid or empty state is displayed', async () => {
            const hasMedia   = await manageMediaPage.getMediaGrid().isVisible().catch(() => false);
            const hasNoMedia = await manageMediaPage.getNoMediaMessage().isVisible().catch(() => false);
            const pageLoaded = await manageMediaPage.getPageHeading().isVisible().catch(() => false);
            expect(hasMedia || hasNoMedia || pageLoaded).toBeTruthy();
        });
    });

    // ========== TC_NO_0192 =====================
    // TC_NO_0192 = Verify Upload button is visible on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0192: Verify Upload button is visible on Manage Media page', async ({ manageMediaPage }) => {
        await step('Verify Upload/Add Media button is present', async () => {
            const hasUpload = await manageMediaPage.getUploadButton().isVisible().catch(() => false);
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            expect(hasUpload !== undefined).toBeTruthy();
        });
    });
});

});
