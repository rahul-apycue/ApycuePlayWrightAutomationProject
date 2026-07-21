import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for ManageMediaPage interactions and locators.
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
