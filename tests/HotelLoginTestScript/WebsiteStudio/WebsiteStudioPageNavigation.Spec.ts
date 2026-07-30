import { test, expect } from '../shared/fixtures';
import { WebsiteStudioPage } from '../../../pages/HotelPages/WebsiteStudio/WebsiteStudioPage';
import { step } from '../../shared/step-logger';

test.describe('Hotel Website Studio Page', () => {

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0682 =====================
        // TC_NO_0682 = Verify the dashboard Website menu navigates to Website Studio
        // Priority   = Medium
        // =========================================
        test('TC_NO_0682: Verify the dashboard Website menu navigates to Website Studio', async ({ page, dashboardPage }) => {
            const studio = new WebsiteStudioPage(page);

            await step('Expand the Website sidebar group and click Website Studio', async () => {
                await dashboardPage.openWebsiteStudio();
            });
            await step('Verify the Website Studio page loads', async () => {
                await expect(page).toHaveURL(/\/website\/studio/);
                await studio.waitForLoaded();
            });
        });

        // ========== TC_NO_0683 =====================
        // TC_NO_0683 = Verify direct URL access to /website/studio loads the page for an
        // authenticated user
        // Priority   = Medium
        // =========================================
        test('TC_NO_0683: Verify direct URL access to /website/studio loads the page for an authenticated user', async ({ page, websiteStudioPage: studio }) => {
            await expect(page).toHaveURL(/\/website\/studio/);
            await expect(studio.getPageHeading()).toBeVisible();
            await expect(studio.getGenerateWebsiteButton()).toBeVisible();
        });

        // ========== TC_NO_0684 =====================
        // TC_NO_0684 = Verify browser back navigation from the Website Studio chat returns to
        // the studio landing page without breaking the authenticated session
        // Priority   = Medium
        // =========================================
        test('TC_NO_0684: Verify browser back navigation from the Website Studio chat returns to the studio landing page', async ({ page, websiteStudioPage: studio }) => {
            await step('Start a chat', async () => {
                await studio.clickGenerateWebsite();
                await expect(page).toHaveURL(/\/website\/studio\/chat/);
            });
            await step('Click browser back and verify the studio landing page is shown', async () => {
                await page.goBack();
                await expect(page).toHaveURL(/\/website\/studio$/);
                await studio.waitForLoaded();
                await expect(studio.getGenerateWebsiteButton()).toBeVisible();
            });
        });
    });

});
