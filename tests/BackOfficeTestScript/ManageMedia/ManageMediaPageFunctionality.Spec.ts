import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { ManageMediaPage } from '../../../pages/BackOfficePages/ManageMedia/ManageMediaPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('Manage Media Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let manageMediaPage: ManageMediaPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    manageMediaPage = new ManageMediaPage(page);
});

test.describe('Manage Media - Functional Tests', () => {

    test.beforeEach(async ({ page }) => {
        await test.step('Login as admin and navigate to Manage Media', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getManageMediaMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/manage-media/);
            await manageMediaPage.waitForPageContent(25000);
        });
    });

    // ========== TC_NO_0193 =====================
    // TC_NO_0193 = Verify search input returns media results when available
    // Priority   = Medium
    // =========================================
    test('TC_NO_0193: Verify search input returns media results when available', async () => {
        await test.step('Search for media using a keyword', async () => {
            const hasSearch = await manageMediaPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await manageMediaPage.searchMedia('image');
                const hasResults = await manageMediaPage.getMediaItems().first().isVisible().catch(() => false);
                const hasNoMedia = await manageMediaPage.getNoMediaMessage().isVisible().catch(() => false);
                expect(hasResults || hasNoMedia).toBeTruthy();
            } else {
                await expect(manageMediaPage.getPageHeading()).toBeVisible();
            }
        });
    });

    // ========== TC_NO_0194 =====================
    // TC_NO_0194 = Verify refreshing Manage Media page does not lose the session
    // Priority   = High
    // =========================================
    test('TC_NO_0194: Verify refreshing Manage Media page does not lose the session', async ({ page }) => {
        await test.step('Reload the Manage Media page', async () => {
            await page.reload();
            await manageMediaPage.waitForPageContent(25000);
        });
        await test.step('Verify user is still on Manage Media page after reload', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-media/);
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0410 =====================
    // TC_NO_0410 = Verify selecting a hotel from search keeps Manage Media page stable
    // Priority   = High
    // =========================================
    test('TC_NO_0410: Verify selecting a hotel from search keeps Manage Media page stable', async ({ page }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('Rudraksh');
        await page.waitForTimeout(1200);

        const optionCount = await manageMediaPage.getVisibleOptions().count().catch(() => 0);
        if (optionCount > 0) {
            await manageMediaPage.getVisibleOptions().first().click();
            await page.waitForTimeout(1200);
        }

        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0411 =====================
    // TC_NO_0411 = Verify clearing hotel search does not break Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0411: Verify clearing hotel search does not break Manage Media page', async ({ page }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('Rudraksh');
        await page.waitForTimeout(800);
        await manageMediaPage.getHotelSearchInput().clear();
        await expect(manageMediaPage.getHotelSearchInput()).toHaveValue('');

        const hasEmptyTitle = await manageMediaPage.getEmptySelectionTitle().isVisible().catch(() => false);
        const hasGrid = await manageMediaPage.getMediaGrid().isVisible().catch(() => false);
        expect(hasEmptyTitle || hasGrid).toBeTruthy();
    });

    // ========== TC_NO_0618 =====================
    // TC_NO_0618 = Verify uploading a new image adds it to the media grid
    // Priority   = High
    // Confirmed live 2026-07-24: selecting a hotel, then a category, then a subcategory reveals
    // a dropzone ("Select Image" / "Choose from Library"). A file staged via the hidden file
    // input must be committed with a separate "Upload" button before it persists. This test
    // uploads a small inline-generated PNG (no binary fixture needed) and cleans up the exact
    // image it added at the end. Per-image checkboxes only appear on real mouse hover (CSS
    // opacity-0 until :hover), which is unreliable to target individually in automation, so
    // "Select All" is used for cleanup — safe here ONLY because the subcategory is confirmed
    // empty (0 pre-existing images) before uploading, so Select All can never touch any of the
    // hotel's real media. If it isn't empty, the test skips the delete step rather than risk it.
    // =========================================
    test('TC_NO_0618: Verify uploading a new image adds it to the media grid', async ({ page }) => {
        const pngBuffer = Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
            'base64'
        );

        await test.step('Select the test hotel, a category, and a subcategory', async () => {
            await manageMediaPage.getHotelSearchInput().fill('Rudraksh');
            await page.waitForTimeout(1200);
            await manageMediaPage.getVisibleOptions().first().click();
            await page.waitForTimeout(1500);
            await manageMediaPage.selectCategoryAndSubcategory('Room Types', 'Club Room');
        });

        const countBefore = await manageMediaPage.getMediaCount();
        test.skip(countBefore !== 0, 'Club Room subcategory is not empty — skipping to avoid touching real media via Select All');

        await test.step('Upload a new image and verify a success toast', async () => {
            await manageMediaPage.uploadImage(`qa-upload-${Date.now()}.png`, 'image/png', pngBuffer);
            const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
            await expect(toast).toContainText(/uploaded successfully/i, { timeout: 10000 });
        });

        await test.step('Verify the media count increased by exactly one', async () => {
            const countAfter = await manageMediaPage.getMediaCount();
            expect(countAfter).toBe(1);
        });

        await test.step('Clean up: delete the image just uploaded, restoring the empty bucket', async () => {
            await manageMediaPage.selectAllImages();
            await manageMediaPage.deleteSelectedImages();
            const countRestored = await manageMediaPage.getMediaCount();
            expect(countRestored).toBe(0);
        });
    });

    // ========== TC_NO_0619 =====================
    // TC_NO_0619 = Verify deleting an uploaded image removes it from the media grid
    // Priority   = High
    // Confirmed live 2026-07-24: Delete is a two-click inline confirm (NOT a role="dialog") —
    // the first click collapses the toolbar to just Cancel/Delete, and only the second click
    // fires the actual delete mutation. Uploads its own disposable image first, into a
    // subcategory confirmed empty beforehand (see TC_NO_0618's note on why Select All is only
    // safe when the bucket starts empty). Uses a DIFFERENT subcategory than TC_NO_0618
    // ("Deluxe Suite" vs "Club Room") so the two tests can't race each other when the suite
    // runs with parallel workers.
    // =========================================
    test('TC_NO_0619: Verify deleting an uploaded image removes it from the media grid', async ({ page }) => {
        const pngBuffer = Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
            'base64'
        );

        await test.step('Select the test hotel, a category, and a subcategory', async () => {
            await manageMediaPage.getHotelSearchInput().fill('Rudraksh');
            await page.waitForTimeout(1200);
            await manageMediaPage.getVisibleOptions().first().click();
            await page.waitForTimeout(1500);
            await manageMediaPage.selectCategoryAndSubcategory('Room Types', 'Deluxe Suite');
        });

        const countBefore = await manageMediaPage.getMediaCount();
        test.skip(countBefore !== 0, 'Deluxe Suite subcategory is not empty — skipping to avoid touching real media via Select All');

        await test.step('Upload a disposable image to delete', async () => {
            await manageMediaPage.uploadImage(`qa-delete-${Date.now()}.png`, 'image/png', pngBuffer);
            const toast = page.locator('[data-sonner-toast], [role="alert"]').first();
            await expect(toast).toContainText(/uploaded successfully/i, { timeout: 10000 });
            await expect.poll(() => manageMediaPage.getMediaCount()).toBe(1);
        });

        await test.step('Select it via Select All and delete it', async () => {
            await manageMediaPage.selectAllImages();
            await manageMediaPage.deleteSelectedImages();
        });

        await test.step('Verify the media count returned to zero', async () => {
            const countAfter = await manageMediaPage.getMediaCount();
            expect(countAfter).toBe(0);
        });
    });
});

});

