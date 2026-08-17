import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

/**
 * Every test in this file previously asserted `expect(<real check> || urlCorrect).toBeTruthy()`,
 * where `urlCorrect` was `page.url().includes('/backoffice/white-label')` — necessarily true,
 * because the whiteLabelPartnerPage fixture has already navigated there before the test body runs.
 * The right-hand side made each assertion unfalsifiable, so the heading, the table and the search
 * input were never actually required to exist. They are asserted directly now.
 */
test.describe('White Label Partner Page', () => {

test.describe('White Label Partner - UI Tests', () => {

    // ========== TC_NO_0173 =====================
    // TC_NO_0173 = Verify White Label Partner page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0173: Verify White Label Partner page loads with correct heading', async ({ whiteLabelPartnerPage }) => {
        await step('Verify the White Label Partner heading is visible', async () => {
            await expect(whiteLabelPartnerPage.pageHeading).toBeVisible();
        });
    });

    // ========== TC_NO_0174 =====================
    // TC_NO_0174 = Verify White Label Partner page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0174: Verify White Label Partner page URL is correct', async ({ page, whiteLabelPartnerPage }) => {
        // whiteLabelPartnerPage is unused directly, but Playwright only resolves fixtures that
        // are destructured — without it here, its click-and-navigate side effect never runs and
        // `page` stays on about:blank (see CLAUDE.md's fixtures section).
        void whiteLabelPartnerPage;
        await step('Verify URL contains /backoffice/white-label', async () => {
            await expect(page).toHaveURL(/\/backoffice\/white-label/);
        });
    });

    // ========== TC_NO_0175 =====================
    // TC_NO_0175 = Verify White Label Partner page displays partner list or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0175: Verify White Label Partner page displays partner list or empty state', async ({ whiteLabelPartnerPage }) => {
        await step('Verify partner list or empty state is displayed', async () => {
            // A genuine either/or — which one renders depends on the data. Asserted as a union so
            // it still fails when NEITHER appears (e.g. the page never loaded at all).
            await expect(
                whiteLabelPartnerPage.partnerTable.or(whiteLabelPartnerPage.noResultsMessage).first(),
            ).toBeVisible();
        });
    });

    // ========== TC_NO_0176 =====================
    // TC_NO_0176 = Verify search input is visible on White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0176: Verify search input is visible on White Label Partner page', async ({ whiteLabelPartnerPage }) => {
        await step('Verify the search input is present', async () => {
            await expect(whiteLabelPartnerPage.searchInput).toBeVisible();
        });
    });
});

});
