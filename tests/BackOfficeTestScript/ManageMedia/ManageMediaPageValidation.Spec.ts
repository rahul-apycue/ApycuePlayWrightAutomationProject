import { test, expect } from '../shared/fixtures';
import { expectStillVisibleAfterSettle } from '../../../pages/shared/wait-utils';

test.describe('Manage Media Page', () => {

test.describe('Manage Media - Validation Tests', () => {

    // ========== TC_NO_0415 =====================
    // TC_NO_0415 = Verify whitespace-only hotel search input is handled safely on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0415: Verify whitespace-only hotel search input is handled safely on Manage Media page', async ({ page, manageMediaPage }) => {
        await expect(manageMediaPage.hotelSearchInput).toBeVisible();

        await manageMediaPage.hotelSearchInput.fill('     ');
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expectStillVisibleAfterSettle(manageMediaPage.pageHeading);
    });

    // ========== TC_NO_0416 =====================
    // TC_NO_0416 = Verify special-character hotel search input is handled safely on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0416: Verify special-character hotel search input is handled safely on Manage Media page', async ({ page, manageMediaPage }) => {
        await expect(manageMediaPage.hotelSearchInput).toBeVisible();

        await manageMediaPage.hotelSearchInput.fill('<script>alert(1)</script>');
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expectStillVisibleAfterSettle(manageMediaPage.pageHeading);
    });

    // ========== TC_NO_0417 =====================
    // TC_NO_0417 = Verify long hotel search input is accepted without breaking Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0417: Verify long hotel search input is accepted without breaking Manage Media page', async ({ page, manageMediaPage }) => {
        await expect(manageMediaPage.hotelSearchInput).toBeVisible();

        await manageMediaPage.hotelSearchInput.fill('A'.repeat(120));
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expectStillVisibleAfterSettle(manageMediaPage.pageHeading);
    });

    // ========== TC_NO_0418 =====================
    // TC_NO_0418 = Verify clearing hotel search keeps Manage Media content stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0418: Verify clearing hotel search keeps Manage Media content stable', async ({ manageMediaPage }) => {
        await expect(manageMediaPage.hotelSearchInput).toBeVisible();

        await manageMediaPage.hotelSearchInput.fill('Rudraksh');
        await manageMediaPage.hotelSearchInput.clear();
        await expect(manageMediaPage.hotelSearchInput).toHaveValue('');

        const hasEmptyTitle = await manageMediaPage.emptySelectionTitle.isVisible().catch(() => false);
        const hasNoMediaMessage = await manageMediaPage.noMediaMessage.isVisible().catch(() => false);
        const hasGrid = await manageMediaPage.mediaGrid.isVisible().catch(() => false);
        expect(hasEmptyTitle || hasNoMediaMessage || hasGrid).toBeTruthy();
    });
});

});
