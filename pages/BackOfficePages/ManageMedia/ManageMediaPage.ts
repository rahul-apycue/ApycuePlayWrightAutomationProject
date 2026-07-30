import { Page, Locator } from '@playwright/test';

/**
 * Page Object for /backoffice/manage-media — per-hotel image library. Reaching an actual
 * upload/delete surface requires selecting a hotel, then a category, then a subcategory (see
 * the CATEGORY / SUBCATEGORY section below) — there's no single "media list" view.
 */
export class ManageMediaPage {

    private page: Page;

    private pageHeading: Locator;
    private uploadButton: Locator;
    private mediaGrid: Locator;
    private noMediaMessage: Locator;
    private searchInput: Locator;
    private filterDropdown: Locator;
    private selectHotelHeading: Locator;
    private hotelSearchInput: Locator;
    private emptySelectionTitle: Locator;
    private emptySelectionSubtitle: Locator;
    private visibleOptions: Locator;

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
    }

    async goto() {
        await this.page.goto('/backoffice/manage-media');
    }

    async searchMedia(query: string) {
        await this.searchInput.fill(query);
        await this.page.waitForTimeout(2000);
    }

    async clearSearch() {
        await this.searchInput.clear();
        await this.page.waitForTimeout(1000);
    }

    /** Polls until the page has left its initial loading state, in whichever end state the current hotel/category selection produces. */
    async waitForPageContent(timeout = 20000) {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForLoadState('networkidle', { timeout: Math.min(timeout, 10000) }).catch(() => { });

        const start = Date.now();
        while (Date.now() - start < timeout) {
            const hasHeading = await this.pageHeading.isVisible().catch(() => false);
            const hasSearchInput = await this.searchInput.isVisible().catch(() => false);
            const hasEmptyState = await this.emptySelectionTitle.isVisible().catch(() => false);
            const hasMediaGrid = await this.mediaGrid.isVisible().catch(() => false);

            if (hasHeading && (hasSearchInput || hasEmptyState || hasMediaGrid)) {
                return;
            }

            await this.page.waitForTimeout(500);
        }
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
        await this.page.waitForTimeout(800);

        await this.getSubcategoryCombobox().click();
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.page.getByRole('option', { name: new RegExp(`^${subcategory}$`, 'i') }).click();
        await this.page.waitForTimeout(1200);
    }

    getSelectAllButton() {
        return this.page.getByRole('button', { name: /^Select All/i });
    }

    // Parses "Select All (N)" into N; returns 0 if the button isn't present (empty bucket).
    async getMediaCount(): Promise<number> {
        const btn = this.getSelectAllButton();
        if (!(await btn.isVisible().catch(() => false))) {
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
        await this.page.waitForTimeout(1500);
        await this.page.getByRole('button', { name: /^Upload$/i }).click();
        await this.page.waitForTimeout(2500);
        // Confirmed live: the dropzone widget keeps its own "Reset" control visible for a beat
        // after the commit, overlapping the grid's selection toolbar underneath it. Touching
        // Select All / Delete before this clears intermittently hits the wrong control.
        await this.page.getByRole('button', { name: /^Reset$/i }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await this.page.waitForTimeout(500);
    }

    // Deletes every currently selected image. Confirmed live: this is a two-click inline
    // confirm, NOT a role="dialog" — the first "Delete" click collapses the toolbar down to
    // just Cancel/Delete, and only the SECOND click actually fires the delete mutation.
    async deleteSelectedImages() {
        const deleteBtn = this.page.getByRole('button', { name: /^Delete$/i }).first();
        await deleteBtn.click();
        await this.page.waitForTimeout(600);
        await deleteBtn.click();
        await this.page.waitForTimeout(2000);
    }

    async selectAllImages() {
        await this.getSelectAllButton().click();
        await this.page.waitForTimeout(500);
    }

    // Per-image checkboxes are CSS opacity-0 until the card is hovered (only appear on real
    // mouse hover, not on a plain click), which is unreliable to target individually in
    // automation. "Select All" is the only reliable selection entry point — callers MUST
    // confirm the bucket was empty (getMediaCount() === 0) before their own upload, so
    // Select All can never end up touching any pre-existing, real hotel media.

    getPageHeading() { return this.pageHeading; }
    getUploadButton() { return this.uploadButton; }
    getMediaGrid() { return this.mediaGrid; }
    getNoMediaMessage() { return this.noMediaMessage; }
    getSearchInput() { return this.searchInput; }
    getFilterDropdown() { return this.filterDropdown; }
    getSelectHotelHeading() { return this.selectHotelHeading; }
    getHotelSearchInput() { return this.hotelSearchInput; }
    getEmptySelectionTitle() { return this.emptySelectionTitle; }
    getEmptySelectionSubtitle() { return this.emptySelectionSubtitle; }
    getVisibleOptions() { return this.visibleOptions; }

    getMediaItems() {
        return this.page.locator('[class*="media-item"], [class*="card"], img');
    }

    getDeleteButtons() {
        return this.page.getByRole('button', { name: /Delete|Remove/i });
    }
}
