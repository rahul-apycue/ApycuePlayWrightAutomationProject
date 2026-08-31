import { Page, Locator, expect } from '@playwright/test';
import { expectAnyVisible, settleAfterSearch } from '../../shared/wait-utils';

/**
 * Page Object for /backoffice/manage-media — per-hotel image library. Reaching an actual
 * upload/delete surface requires selecting a hotel, then a category, then a subcategory (see
 * the CATEGORY / SUBCATEGORY section below) — there's no single "media list" view.
 */
export class ManageMediaPage {

    private page: Page;

    readonly pageHeading: Locator;
    readonly uploadButton: Locator;
    readonly mediaGrid: Locator;
    readonly noMediaMessage: Locator;
    readonly searchInput: Locator;
    readonly filterDropdown: Locator;
    readonly selectHotelHeading: Locator;
    readonly hotelSearchInput: Locator;
    readonly emptySelectionTitle: Locator;
    readonly emptySelectionSubtitle: Locator;
    readonly visibleOptions: Locator;
    // The dropzone controls that only render once BOTH a category and a subcategory are picked.
    private selectImageButton: Locator;
    private chooseFromLibraryButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: /Manage Media|Media/i });
        this.uploadButton = page.getByRole('button', { name: /Upload|Add Media|Add/i });
        this.mediaGrid = page.locator('[class*="grid"], [class*="media"], [class*="gallery"]').first();
        this.noMediaMessage = page.getByText(/No media|No files|No results|Select a hotel to manage media/i).first();
        this.searchInput = page.getByPlaceholder(/search/i).first();
        this.filterDropdown = page.getByRole('combobox').first();
        this.selectHotelHeading = page.getByText(/Select Hotel/i).first();
        this.hotelSearchInput = page.getByPlaceholder(/Search by hotel name or code/i).first();
        this.emptySelectionTitle = page.getByText(/Select a hotel to manage media/i).first();
        this.emptySelectionSubtitle = page.getByText(/Use the search bar above to find and select a hotel/i).first();
        this.visibleOptions = page.getByRole('option');
        this.selectImageButton = page.getByRole('button', { name: /Select Image/i }).first();
        this.chooseFromLibraryButton = page.getByRole('button', { name: /Choose from Library/i }).first();
    }

    async goto() {
        await this.page.goto('/backoffice/manage-media');
    }

    async searchMedia(query: string) {
        await this.searchInput.fill(query);
        await settleAfterSearch(this.page, this.visibleOptions);
    }

    async clearSearch() {
        await this.searchInput.clear();
        await settleAfterSearch(this.page, this.visibleOptions);
    }

    /**
     * Waits for the page to leave its initial loading state. The heading is always present, and
     * beyond it exactly one of the search bar / empty-selection prompt / media grid renders
     * depending on the current hotel+category selection — so both are asserted, and both throw.
     */
    async waitForPageContent(timeout = 20000) {
        await this.page.waitForLoadState('domcontentloaded');
        await expectAnyVisible([this.pageHeading], timeout);
        await expectAnyVisible([this.searchInput, this.emptySelectionTitle, this.mediaGrid], timeout);
    }

    // ==================== CATEGORY / SUBCATEGORY + UPLOAD/DELETE ====================
    // Confirmed live 2026-07-24: a hotel must be selected, then a category, then a
    // subcategory, before the upload dropzone and media grid for that specific bucket appear.
    /** First combobox on the page — only meaningful once a hotel is selected. */
    getCategoryCombobox() {
        return this.page.getByRole('combobox').first();
    }

    /** Second combobox — stays disabled until a Category is picked (hence the wait in selectCategoryAndSubcategory()). */
    getSubcategoryCombobox() {
        return this.page.getByRole('combobox').nth(1);
    }

    /** Full selection sequence needed before any upload dropzone appears — see class-level note. */
    async selectCategoryAndSubcategory(category: string, subcategory: string) {
        await this.getCategoryCombobox().click();
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.page.getByRole('option', { name: new RegExp(`^${category}$`, 'i') }).click();
        // The subcategory combobox is disabled until a category is set — that transition is the
        // real signal the selection registered, rather than a fixed sleep.
        await expect(this.getSubcategoryCombobox()).toBeEnabled({ timeout: 15000 });

        await this.getSubcategoryCombobox().click();
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.page.getByRole('option', { name: new RegExp(`^${subcategory}$`, 'i') }).click();
        // Once both are picked, this bucket's dropzone renders (confirmed live — see CLAUDE.md).
        await expectAnyVisible([this.selectImageButton, this.chooseFromLibraryButton], 20000);
    }

    getSelectAllButton() {
        return this.page.getByRole('button', { name: /^Select All/i });
    }

    // Parses "Select All (N)" into N; returns 0 if the button isn't present (empty bucket).
    // The absence of the button is a genuine, expected state here — not a swallowed failure —
    // and isVisible() already returns false for a missing element without throwing.
    async getMediaCount(): Promise<number> {
        const btn = this.getSelectAllButton();
        if (!(await btn.isVisible())) {
            return 0;
        }
        const text = await btn.innerText();
        const match = text.match(/\((\d+)\)/);
        return match ? parseInt(match[1], 10) : 0;
    }

    getFileInput() {
        return this.page.locator('input[type="file"]').first();
    }

    // Stages a file into the dropzone then commits it via the "Upload" button that appears.
    async uploadImage(fileName: string, mimeType: string, buffer: Buffer) {
        await this.getFileInput().setInputFiles({ name: fileName, mimeType, buffer });
        // Staging only previews the file — a real "Upload" button then appears and must be
        // clicked to persist it. Waiting for that button IS the "staged" signal.
        const uploadButton = this.page.getByRole('button', { name: /^Upload$/i });
        await expect(uploadButton).toBeVisible({ timeout: 15000 });
        await uploadButton.click();
        // Confirmed live: the dropzone widget keeps its own "Reset" control visible for a beat
        // after the commit, overlapping the grid's selection toolbar underneath it. Touching
        // Select All / Delete before this clears intermittently hits the wrong control. This
        // now throws if Reset never clears — previously it was swallowed, so a stuck dropzone
        // surfaced later as an unrelated wrong-element click.
        await this.page.getByRole('button', { name: /^Reset$/i }).waitFor({ state: 'hidden', timeout: 15000 });
    }

    // Deletes every currently selected image. Confirmed live: this is a two-click inline
    // confirm, NOT a role="dialog" — the first "Delete" click collapses the toolbar down to
    // just Cancel/Delete, and only the SECOND click actually fires the delete mutation.
    async deleteSelectedImages() {
        const deleteBtn = this.page.getByRole('button', { name: /^Delete$/i }).first();
        const cancelBtn = this.page.getByRole('button', { name: /^Cancel$/i }).first();
        await deleteBtn.click();
        // The toolbar collapsing to Cancel/Delete is the confirm step actually opening.
        await expect(cancelBtn).toBeVisible({ timeout: 10000 });
        await deleteBtn.click();
        // ...and it collapsing back again is the mutation having been fired and settled.
        await expect(cancelBtn).toBeHidden({ timeout: 20000 });
    }

    async selectAllImages() {
        await this.getSelectAllButton().click();
        // Selecting reveals the grid's Delete control — that's the real "selection applied" signal.
        await expect(this.page.getByRole('button', { name: /^Delete$/i }).first()).toBeVisible({ timeout: 10000 });
    }

    // Per-image checkboxes are CSS opacity-0 until the card is hovered (only appear on real
    // mouse hover, not on a plain click), which is unreliable to target individually in
    // automation. "Select All" is the only reliable selection entry point — callers MUST
    // confirm the bucket was empty (getMediaCount() === 0) before their own upload, so
    // Select All can never end up touching any pre-existing, real hotel media.

    getMediaItems() {
        return this.page.locator('[class*="media-item"], [class*="card"], img');
    }

    getDeleteButtons() {
        return this.page.getByRole('button', { name: /Delete|Remove/i });
    }
}
