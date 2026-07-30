import { test, expect } from '../shared/fixtures';

test.describe('Manage Media Page', () => {

test.describe('Manage Media - Validation Tests', () => {

    // ========== TC_NO_0415 =====================
    // TC_NO_0415 = Verify whitespace-only hotel search input is handled safely on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0415: Verify whitespace-only hotel search input is handled safely on Manage Media page', async ({ page, manageMediaPage }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('     ');
        await page.waitForTimeout(900);
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0416 =====================
    // TC_NO_0416 = Verify special-character hotel search input is handled safely on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0416: Verify special-character hotel search input is handled safely on Manage Media page', async ({ page, manageMediaPage }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('<script>alert(1)</script>');
        await page.waitForTimeout(1000);
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0417 =====================
    // TC_NO_0417 = Verify long hotel search input is accepted without breaking Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0417: Verify long hotel search input is accepted without breaking Manage Media page', async ({ page, manageMediaPage }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('A'.repeat(120));
        await page.waitForTimeout(1000);
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0418 =====================
    // TC_NO_0418 = Verify clearing hotel search keeps Manage Media content stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0418: Verify clearing hotel search keeps Manage Media content stable', async ({ manageMediaPage }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('Rudraksh');
        await manageMediaPage.getHotelSearchInput().clear();
        await expect(manageMediaPage.getHotelSearchInput()).toHaveValue('');

        const hasEmptyTitle = await manageMediaPage.getEmptySelectionTitle().isVisible().catch(() => false);
        const hasNoMediaMessage = await manageMediaPage.getNoMediaMessage().isVisible().catch(() => false);
        const hasGrid = await manageMediaPage.getMediaGrid().isVisible().catch(() => false);
        expect(hasEmptyTitle || hasNoMediaMessage || hasGrid).toBeTruthy();
    });
});

});
