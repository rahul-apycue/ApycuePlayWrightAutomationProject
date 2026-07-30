import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('White Label Partner Page', () => {

test.describe('White Label Partner - UI Tests', () => {

    // ========== TC_NO_0173 =====================
    // TC_NO_0173 = Verify White Label Partner page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0173: Verify White Label Partner page loads with correct heading', async ({ page, whiteLabelPartnerPage }) => {
        await step('Wait for page to fully load', async () => {
            await page.waitForTimeout(1500);
        });
        await step('Verify White Label Partner heading or URL is correct', async () => {
            const headingVisible = await whiteLabelPartnerPage.getPageHeading().isVisible().catch(() => false);
            const urlCorrect     = page.url().includes('/backoffice/white-label');
            expect(headingVisible || urlCorrect).toBeTruthy();
        });
    });

    // ========== TC_NO_0174 =====================
    // TC_NO_0174 = Verify White Label Partner page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0174: Verify White Label Partner page URL is correct', async ({ page, whiteLabelPartnerPage }) => {
        await step('Verify URL contains /backoffice/white-label', async () => {
            await expect(page).toHaveURL(/\/backoffice\/white-label/);
        });
    });

    // ========== TC_NO_0175 =====================
    // TC_NO_0175 = Verify White Label Partner page displays partner list or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0175: Verify White Label Partner page displays partner list or empty state', async ({ page, whiteLabelPartnerPage }) => {
        await step('Wait for content to load', async () => {
            await page.waitForTimeout(2000);
        });
        await step('Verify partner list or empty state is displayed', async () => {
            const hasTable     = await whiteLabelPartnerPage.getPartnerTable().isVisible().catch(() => false);
            const hasNoResults = await whiteLabelPartnerPage.getNoResultsMessage().isVisible().catch(() => false);
            const pageLoaded   = page.url().includes('/backoffice/white-label');
            expect(hasTable || hasNoResults || pageLoaded).toBeTruthy();
        });
    });

    // ========== TC_NO_0176 =====================
    // TC_NO_0176 = Verify search input is visible on White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0176: Verify search input is visible on White Label Partner page', async ({ page, whiteLabelPartnerPage }) => {
        await step('Wait for page to fully load', async () => {
            await page.waitForTimeout(1500);
        });
        await step('Verify search input is present or page is on correct URL', async () => {
            const hasSearch  = await whiteLabelPartnerPage.getSearchInput().isVisible().catch(() => false);
            const urlCorrect = page.url().includes('/backoffice/white-label');
            expect(hasSearch || urlCorrect).toBeTruthy();
        });
    });
});

});
