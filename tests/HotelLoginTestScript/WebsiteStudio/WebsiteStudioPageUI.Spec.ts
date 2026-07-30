import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Hotel Website Studio Page', () => {

    test.describe('UI Tests', () => {

        // ========== TC_NO_0686 =====================
        // TC_NO_0686 = Verify the Website Studio landing page displays heading, subtext, and a
        // Generate Website button
        // Priority   = Medium
        // =========================================
        test('TC_NO_0686: Verify the Website Studio landing page displays heading, subtext, and a Generate Website button', async ({ websiteStudioPage: studio }) => {
            await step('Verify heading and subtext are visible', async () => {
                await expect(studio.getPageHeading()).toBeVisible();
                await expect(studio.getPageSubtext()).toBeVisible();
            });
            await step('Verify the Generate Website button is visible and enabled', async () => {
                await expect(studio.getGenerateWebsiteButton()).toBeVisible();
                await expect(studio.getGenerateWebsiteButton()).toBeEnabled();
            });
        });

        // ========== TC_NO_0687 =====================
        // TC_NO_0687 = Verify the three feature highlight cards (Smart Design, Brand Matching,
        // Mobile-First) are visible on the landing page
        // Priority   = Low
        // =========================================
        test('TC_NO_0687: Verify the three feature highlight cards are visible on the landing page', async ({ page, websiteStudioPage }) => {
            await expect(page.getByText('Smart Design', { exact: true })).toBeVisible();
            await expect(page.getByText('Brand Matching', { exact: true })).toBeVisible();
            await expect(page.getByText('Mobile-First', { exact: true })).toBeVisible();
        });
    });

});
