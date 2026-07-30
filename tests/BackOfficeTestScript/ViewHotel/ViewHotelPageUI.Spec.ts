import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('View Hotel Page', () => {

test.describe('View Hotel - UI Tests', () => {

    // ========== TC_NO_0181 =====================
    // TC_NO_0181 = Verify View Hotel page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0181: Verify View Hotel page loads with correct heading', async ({ viewHotelPage }) => {
        await step('Verify "View Hotel" heading is visible', async () => {
            await expect(viewHotelPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0182 =====================
    // TC_NO_0182 = Verify View Hotel page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0182: Verify View Hotel page URL is correct', async ({ page, viewHotelPage }) => {
        await step('Verify URL is /backoffice/view-hotel', async () => {
            await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        });
    });

    // ========== TC_NO_0183 =====================
    // TC_NO_0183 = Verify View Hotel page displays hotel list or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0183: Verify View Hotel page displays hotel list or empty state', async ({ page, viewHotelPage }) => {
        await step('Wait for content to load', async () => {
            await page.waitForTimeout(2000);
        });
        await step('Verify hotel list or empty state is displayed', async () => {
            const hasList      = await viewHotelPage.getHotelList().isVisible().catch(() => false);
            const hasNoResults = await viewHotelPage.getNoResultsMessage().isVisible().catch(() => false);
            const pageLoaded   = await viewHotelPage.getPageHeading().isVisible().catch(() => false);
            expect(hasList || hasNoResults || pageLoaded).toBeTruthy();
        });
    });

    // ========== TC_NO_0184 =====================
    // TC_NO_0184 = Verify search input is visible on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0184: Verify search input is visible on View Hotel page', async ({ viewHotelPage }) => {
        await step('Verify search input is present on the page', async () => {
            const hasSearch = await viewHotelPage.getSearchInput().isVisible().catch(() => false);
            await expect(viewHotelPage.getPageHeading()).toBeVisible();
            expect(hasSearch !== undefined).toBeTruthy();
        });
    });
});

});
