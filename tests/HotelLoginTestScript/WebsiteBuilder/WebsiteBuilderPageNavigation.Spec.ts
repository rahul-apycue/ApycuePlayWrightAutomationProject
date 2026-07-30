import { test, expect } from '../shared/fixtures';
import { WebsiteBuilderPage } from '../../../pages/HotelPages/WebsiteBuilder/WebsiteBuilderPage';
import { step } from '../../shared/step-logger';

test.describe('Hotel Website Builder Page', () => {

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0698 =====================
        // TC_NO_0698 = Verify the dashboard Website menu navigates to Website Builder
        // Priority   = Medium
        // =========================================
        test('TC_NO_0698: Verify the dashboard Website menu navigates to Website Builder', async ({ page, dashboardPage }) => {
            const builder = new WebsiteBuilderPage(page);

            await step('Expand the Website sidebar group and click Website Builder', async () => {
                await dashboardPage.openWebsiteBuilder();
            });
            await step('Verify the Website Builder page loads', async () => {
                await expect(page).toHaveURL(/\/website\/builder/);
                await builder.waitForLoaded();
            });
        });

        // ========== TC_NO_0699 =====================
        // TC_NO_0699 = Verify direct URL access to /website/builder loads the page for an
        // authenticated user
        // Priority   = Medium
        // =========================================
        test('TC_NO_0699: Verify direct URL access to /website/builder loads the page for an authenticated user', async ({ page, websiteBuilderPage: builder }) => {
            await expect(page).toHaveURL(/\/website\/builder/);
            await expect(builder.getPageHeading()).toBeVisible();
        });
    });

});
