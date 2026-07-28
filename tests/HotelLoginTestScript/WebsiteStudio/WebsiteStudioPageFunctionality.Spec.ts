import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { WebsiteStudioPage } from '../../../pages/HotelPages/WebsiteStudio/WebsiteStudioPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

// The staging environment caps real website generation at 12 total per environment — once
// used up, "Generate Website" is disabled outright until reset. Tests that complete the real
// generation flow are opt-in only (skipped by default) so `npm test` / routine full-suite runs
// never spend a slot. Run them deliberately with:
//   RUN_WEBSITE_GENERATION=1 node scripts/run-tests.js --project=chromium --grep "TC_NO_0680|TC_NO_0688"
const GENERATION_TESTS_ENABLED = process.env.RUN_WEBSITE_GENERATION === '1';

test.describe('Hotel Website Studio Page', () => {

    let loginPage: HotelLoginPage;
    let dashboardPage: HotelDashboardPage;
    let studio: WebsiteStudioPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new HotelLoginPage(page);
        dashboardPage = new HotelDashboardPage(page);
        studio = new WebsiteStudioPage(page);
        await test.step('Login with valid active admin credentials and open Website Studio', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
            await studio.goto();
            await expect(studio.getPageHeading()).toBeVisible();
        });
    });

    test.describe('Functional Tests', () => {

        // ========== TC_NO_0680 =====================
        // TC_NO_0680 = Verify the complete Website Studio flow generates a website with a
        // working Preview button
        // Priority   = High
        // Confirmed live 2026-07-24: clicking "Generate Website" starts a chat that (1) shows a
        // card confirming the property's identity with Yes/No, (2) on Yes, shows a template
        // carousel gated behind a "Confirm Template Selection" button, and (3) on confirm,
        // generates the site and reveals a "Preview" button. Runs against the shared
        // HOTEL_ADMIN test property (142 / Coral Beach Resort) — same fixture already used
        // throughout this suite — not an arbitrary/real customer property.
        // OPT-IN ONLY — spends one of the 12 total staging generation slots. See
        // RUN_WEBSITE_GENERATION note above.
        // =========================================
        test('TC_NO_0680: Verify the complete Website Studio flow generates a website with a working Preview button', async ({ page }) => {
            test.skip(!GENERATION_TESTS_ENABLED, 'Spends one of the 12 staging generation slots — opt in with RUN_WEBSITE_GENERATION=1');

            // Real AI-driven generation is a section-by-section pipeline ("2 sections being
            // generated / Creating Banner Hero...", etc.), not one atomic call — confirmed live
            // 2026-07-24 taking anywhere from ~90s up to (at least) 5+ minutes depending on how
            // many sections the chosen template needs and backend load. Give this test and the
            // final assertion very generous headroom rather than guessing a tight one.
            test.setTimeout(600000);

            await test.step('Click Generate Website and verify the hotel-confirmation card appears', async () => {
                await studio.clickGenerateWebsite();
                await expect(page).toHaveURL(/\/website\/studio\/chat/);
                await expect(studio.getConfirmYesButton()).toBeVisible({ timeout: 15000 });
                await expect(studio.getConfirmNoButton()).toBeVisible();
            });

            await test.step('Confirm the hotel identity with Yes and verify the template picker appears', async () => {
                await studio.confirmHotelIdentity(true);
                await expect(studio.getConfirmTemplateSelectionButton()).toBeVisible({ timeout: 15000 });
            });

            await test.step('Confirm the (pre-selected) template', async () => {
                // Confirmed live 2026-07-24: "Template - 1" is pre-selected by default (shown
                // with a highlighted border) as soon as the picker renders — no explicit template
                // click is required, matching the real flow. selectTemplate() remains available
                // on the page object for a test that needs to pick a different one explicitly.
                await studio.confirmTemplateSelection();
            });

            await test.step('Verify the website is generated and the Preview button appears', async () => {
                await expect(studio.getSuccessHeading()).toBeVisible({ timeout: 540000 });
                await expect(studio.getPreviewButton()).toBeVisible();
                await expect(studio.getPreviewButton()).toBeEnabled();
            });
        });

        // ========== TC_NO_0688 =====================
        // TC_NO_0688 = Verify the Website Studio flow generates a website when a non-default
        // template (Template 3) is explicitly selected
        // Priority   = Medium
        // Proves generation isn't hardcoded to the pre-selected default (Template 1) — picking
        // a different template in the carousel and confirming still completes the same pipeline.
        // OPT-IN ONLY — spends one of the 12 total staging generation slots (in addition to the
        // one TC_NO_0680 spends). See RUN_WEBSITE_GENERATION note above; deliberately uses a
        // DIFFERENT template than TC_NO_0680 rather than duplicating coverage of the default.
        // =========================================
        test('TC_NO_0688: Verify the Website Studio flow generates a website when Template 3 is explicitly selected', async ({ page }) => {
            test.skip(!GENERATION_TESTS_ENABLED, 'Spends one of the 12 staging generation slots — opt in with RUN_WEBSITE_GENERATION=1');
            test.setTimeout(600000);

            await test.step('Click Generate Website and verify the hotel-confirmation card appears', async () => {
                await studio.clickGenerateWebsite();
                await expect(page).toHaveURL(/\/website\/studio\/chat/);
                await expect(studio.getConfirmYesButton()).toBeVisible({ timeout: 15000 });
            });

            await test.step('Confirm the hotel identity with Yes and verify the template picker appears', async () => {
                await studio.confirmHotelIdentity(true);
                await expect(studio.getConfirmTemplateSelectionButton()).toBeVisible({ timeout: 15000 });
            });

            await test.step('Explicitly select Template 3 and confirm the selection', async () => {
                await studio.selectTemplate(3);
                await studio.confirmTemplateSelection();
            });

            await test.step('Verify the website is generated and the Preview button appears', async () => {
                await expect(studio.getSuccessHeading()).toBeVisible({ timeout: 540000 });
                await expect(studio.getPreviewButton()).toBeVisible();
                await expect(studio.getPreviewButton()).toBeEnabled();
            });
        });

        // ========== TC_NO_0681 =====================
        // TC_NO_0681 = Verify declining the hotel confirmation with "No" shows a support
        // contact message instead of proceeding to template selection
        // Priority   = Medium
        // Confirmed live 2026-07-24: clicking "No" replies with a fixed support-contact message
        // and the flow stops there — the template picker never appears. Nothing is generated,
        // so no cleanup/restoration is needed.
        // =========================================
        test('TC_NO_0681: Verify declining the hotel confirmation with "No" shows a support contact message', async ({ page }) => {
            await test.step('Click Generate Website and wait for the hotel-confirmation card', async () => {
                await studio.clickGenerateWebsite();
                await expect(page).toHaveURL(/\/website\/studio\/chat/);
                await expect(studio.getConfirmNoButton()).toBeVisible({ timeout: 15000 });
            });

            await test.step('Decline with No and verify the support-contact message is shown', async () => {
                await studio.confirmHotelIdentity(false);
                await expect(studio.getDeclineSupportMessage()).toBeVisible({ timeout: 10000 });
            });

            await test.step('Verify the template picker never appeared', async () => {
                await expect(studio.getConfirmTemplateSelectionButton()).toHaveCount(0);
            });
        });
    });

});
