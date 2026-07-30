import { Page, Locator } from '@playwright/test';

/**
 * Page Object for /backoffice/manage-hotels — the admin hotel list: search/filter, pagination,
 * Edit dialog, and the Deactivate/Reactivate reason-modal flow shared in shape with Manage
 * Reseller / White Label Partner / User Management (see the section further down).
 */
export class ManageHotelsPage {

    private page: Page;

    // ==================== LIST PAGE ELEMENTS ====================
    private pageHeading: Locator;
    private searchInput: Locator;
    private hotelCodeSearchInput: Locator;
    private hotelTable: Locator;
    private addHotelButton: Locator;
    private noResultsMessage: Locator;
    private paginationNext: Locator;
    private paginationPrev: Locator;
    private countryFilterCombobox: Locator;
    private statusFilterCombobox: Locator;
    private itemsPerPageCombobox: Locator;
    private clearFiltersButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: /Manage Hotels/i });
        // NOTE: the list page has two search boxes ("Hotel Name" and "Hotel Code"), both
        // placeholder-matched by /search/i — this locator is ambiguous between them and only
        // resolves via getByPlaceholder's partial match on whichever one is queried elsewhere.
        this.searchInput = page.getByPlaceholder(/search/i);
        this.hotelCodeSearchInput = page.getByRole('textbox', { name: 'Hotel Code' });
        this.hotelTable = page.locator('table, [role="table"], [class*="table"]').first();
        this.addHotelButton = page.getByRole('button', { name: /Add|Create|New Hotel/i });
        this.noResultsMessage = page.getByText(/No hotels|No results|No data/i);
        this.paginationNext = page.getByRole('button', { name: /Next|>/i });
        this.paginationPrev = page.getByRole('button', { name: /Previous|Prev|</i });
        // Confirmed live 2026-07-24: 3 comboboxes above the table in this fixed order —
        // Country ("All Countries", 207 options), Status ("All Status"/"Active"/"Inactive"),
        // and items-per-page ("25"). Scoped by their preceding <label> rather than index.
        this.countryFilterCombobox = page.locator('label').filter({ hasText: /^Country$/i }).locator('xpath=following::*[@role="combobox"][1]').first();
        this.statusFilterCombobox = page.locator('label').filter({ hasText: /^Status$/i }).locator('xpath=following::*[@role="combobox"][1]').first();
        // No stable label/role to scope by, so this relies on items-per-page being the LAST
        // combobox on the page — fragile if the UI ever adds another combobox after it.
        this.itemsPerPageCombobox = page.getByRole('combobox').last();
        this.clearFiltersButton = page.getByRole('button', { name: /Clear Filters/i });
    }

    /** Navigates directly to the Manage Hotels list (bypasses the dashboard menu click). */
    async goto() {
        await this.page.goto('/backoffice/manage-hotels');
    }

    /** Types into the ambiguous Hotel Name/Code search box and waits out the list's debounce. */
    async searchHotel(query: string) {
        await this.searchInput.fill(query);
        await this.page.waitForTimeout(2000);
    }

    /** Same as searchHotel but for the dedicated Hotel Code field; clears first to avoid stale text. */
    async searchHotelByCode(code: string) {
        await this.hotelCodeSearchInput.fill('');
        await this.hotelCodeSearchInput.fill(code);
        await this.page.waitForTimeout(2000);
    }

    getHotelCodeSearchInput() { return this.hotelCodeSearchInput; }

    /** The first data row currently rendered — used when a test just needs "any" row. */
    getFirstRow() {
        return this.getTableBodyRows().first();
    }

    /** Clears the search box and waits for the (now-unfiltered) list to settle. */
    async clearSearch() {
        await this.searchInput.clear();
        await this.page.waitForTimeout(1000);
    }

    getPageHeading() { return this.pageHeading; }
    getSearchInput() { return this.searchInput; }
    getHotelTable() { return this.hotelTable; }
    getAddHotelButton() { return this.addHotelButton; }
    getNoResultsMessage() { return this.noResultsMessage; }
    getPaginationNext() { return this.paginationNext; }
    getPaginationPrev() { return this.paginationPrev; }
    getCountryFilterCombobox() { return this.countryFilterCombobox; }
    getStatusFilterCombobox() { return this.statusFilterCombobox; }
    getItemsPerPageCombobox() { return this.itemsPerPageCombobox; }
    getClearFiltersButton() { return this.clearFiltersButton; }

    /** The numbered pagination button for a specific page (e.g. "2"), matched by exact label. */
    getPaginationPageButton(pageNumber: number | string) {
        return this.page.getByRole('button', { name: new RegExp(`^${pageNumber}$`) });
    }

    /** Opens any of the three filter comboboxes and picks a named option (Country/Status/items-per-page). */
    async selectFilterOption(combobox: Locator, optionName: string | RegExp) {
        await combobox.click();
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.page.getByRole('option', { name: optionName }).first().click();
        await this.page.waitForTimeout(1200);
    }

    // ==================== TABLE / ROWS ====================

    /** Broader row locator (table rows OR ARIA rows) — use when the exact markup isn't known yet. */
    getTableRows() {
        return this.page.locator('table tbody tr, [role="row"]');
    }

    /** Strict `<table><tbody><tr>` rows — use once the table's real markup is confirmed. */
    getTableBodyRows() {
        return this.page.locator('table tbody tr');
    }

    getEditButtons() {
        return this.page.getByRole('button', { name: /Edit/i });
    }

    getDeleteButtons() {
        return this.page.getByRole('button', { name: /Delete|Remove/i });
    }

    getViewButtons() {
        return this.page.getByRole('button', { name: /View|Details/i });
    }

    /** The "Showing X to Y of Z" (or similar) summary text above/below the table. */
    getResultsCount() {
        return this.page.getByText(/total|showing|results/i).first();
    }

    getSortableHeaders() {
        return this.page.locator('th[role="columnheader"], thead th');
    }

    getDeactivateButtons() {
        return this.page.getByRole('button', { name: /Deactivate|Disable|Set Inactive|Inactive/i });
    }

    /** Fallback for builds that render the active/inactive state as a toggle/checkbox, not a button. */
    getDeactivateToggles() {
        return this.page.locator('table tbody tr [role="switch"], table tbody tr input[type="checkbox"]');
    }

    /** Scoped to a specific row — every Active row shows exactly this button, never Reactivate. */
    getRowDeactivateButton(row: Locator) {
        return row.getByRole('button', { name: /^Deactivate$/i });
    }

    /** Scoped to a specific row — every Inactive row shows exactly this button, never Deactivate. */
    getRowReactivateButton(row: Locator) {
        return row.getByRole('button', { name: /^Reactivate$/i });
    }

    // ==================== DEACTIVATE / REACTIVATE REASON MODAL ====================
    // Both modals ARE reachable via a proper role="dialog" container (confirmed live) —
    // the reason combobox is scoped to it directly rather than counted via XPath
    // following-siblings from the heading, which was fragile and had drifted wrong
    // (the Deactivate dialog has exactly ONE combobox, confirmed live 2026-07-23; the
    // old locator counted "[2]" — the 2nd combobox in the whole document, not the
    // dialog — and silently matched nothing inside the dialog).

    /** The currently-open Radix dialog, whatever its content — Deactivate/Reactivate/Edit all use this shell. */
    getDialog() {
        return this.page.getByRole('dialog');
    }

    getDeactivateDialogHeading() {
        // Not anchored: the live heading is prefixed with a "⚠️ " warning emoji
        // ("⚠️ Deactivate Hotel"), which an exact ^...$ match would never match.
        return this.getDialog().getByRole('heading', { name: /Deactivate Hotel/i });
    }

    /** The reason dropdown inside the Deactivate dialog — placeholder reads "Select reason for deactivation". */
    getDeactivateReasonCombobox() {
        return this.getDialog().getByRole('combobox');
    }

    /** Submits the Deactivate dialog — a no-op click (dialog stays open) if no reason is selected yet. */
    getConfirmDeactivationButton() {
        return this.getDialog().getByRole('button', { name: /Confirm Deactivation/i });
    }

    getReactivateDialogHeading() {
        // Same non-anchored reasoning as getDeactivateDialogHeading() — the live heading
        // likely carries its own decorative icon prefix too.
        return this.getDialog().getByRole('heading', { name: /Reactivate Hotel/i });
    }

    /** The reason dropdown inside the Reactivate dialog — separate locator from Deactivate's for readability, same markup shape. */
    getReactivateReasonCombobox() {
        return this.getDialog().getByRole('combobox');
    }

    /** Submits the Reactivate dialog. */
    getConfirmReactivationButton() {
        return this.getDialog().getByRole('button', { name: /Confirm Reactivation/i });
    }

    getDialogCancelButton() {
        return this.getDialog().getByRole('button', { name: /^Cancel$/i });
    }

    // The dialog's "X" dismiss control (accessible name "Close"), separate from Cancel.
    getDialogCloseButton() {
        return this.getDialog().getByRole('button', { name: /^Close$/i });
    }

    /** A specific option inside the currently-open reason dropdown, matched by its label. */
    getReasonOption(name: string | RegExp) {
        return this.page.getByRole('option', { name });
    }

    // The free-text "Please specify" field (a textarea) that only appears once the "Other"
    // reason is selected. Placeholder is "Enter specific reason for (de|re)activation...".
    getSpecifyReasonInput() {
        return this.getDialog().getByPlaceholder(/Enter specific reason/i);
    }

    // Selecting "Other" reveals a required "Please specify" textarea; confirming without filling
    // it silently fails. Fill it with a test value, but only for the "Other" option.
    private async fillSpecifyIfOther(reason: string) {
        if (/^Other$/i.test(reason)) {
            await this.getSpecifyReasonInput().fill('Testing Purpose');
        }
    }

    /** Opens the given action's reason dropdown, picks a SPECIFIC reason by label, and confirms. */
    async selectReasonAndConfirm(action: 'deactivate' | 'reactivate', reason: string) {
        const combobox = action === 'deactivate' ? this.getDeactivateReasonCombobox() : this.getReactivateReasonCombobox();
        await combobox.click();
        // Wait for the dropdown to actually render before clicking a specific option by
        // name — without this, a slow render under real network latency can make the
        // click silently miss, which is exactly the kind of thing that leaves a shared
        // test hotel stuck in the wrong state when this runs inside cleanup (ensureActive).
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.getReasonOption(reason).click();
        await this.fillSpecifyIfOther(reason);
        const confirmButton = action === 'deactivate' ? this.getConfirmDeactivationButton() : this.getConfirmReactivationButton();
        await confirmButton.click();
        await this.page.waitForTimeout(1500);
    }

    // Picks an arbitrary (not hardcoded) option from the reason dropdown — used when the
    // test only needs to prove "whatever was picked doesn't leak", not check a specific value.
    // Returns the picked option's label so the caller can assert against it.
    async selectAnyReasonAndConfirm(action: 'deactivate' | 'reactivate'): Promise<string> {
        const combobox = action === 'deactivate' ? this.getDeactivateReasonCombobox() : this.getReactivateReasonCombobox();
        await combobox.click();
        const options = this.page.locator('[role="option"]');
        await options.first().waitFor({ state: 'visible' });
        const count = await options.count();
        const index = Math.floor(Math.random() * count);
        const pickedOption = options.nth(index);
        const pickedReason = (await pickedOption.innerText()).trim();
        await pickedOption.click();
        await this.fillSpecifyIfOther(pickedReason);
        const confirmButton = action === 'deactivate' ? this.getConfirmDeactivationButton() : this.getConfirmReactivationButton();
        await confirmButton.click();
        await this.page.waitForTimeout(1500);
        return pickedReason;
    }

    // ==================== EDIT DIALOG ====================

    getEditDialogHeading() {
        return this.page.getByRole('heading', { name: /Edit Hotel|Update Hotel|Edit/i });
    }

    /** Broader than getDialog() — also matches non-role="dialog" open panels (data-state="open"), for builds that render Edit as a side panel instead of a modal. */
    getEditDialogContainer() {
        return this.page.locator('[role="dialog"], [data-state="open"]').first();
    }

    /** Found by walking from the "Hotel Name" <label> to the next <input> — no stable id/name attribute to target directly. */
    getEditHotelNameInput() {
        const dialog = this.getEditDialogContainer();
        return dialog
            .locator('label')
            .filter({ hasText: /Hotel Name/i })
            .locator('xpath=following::input[1]')
            .first();
    }

    /** Same label-to-next-input strategy as getEditHotelNameInput(), scoped to the "City" field. */
    getEditCityInput() {
        const dialog = this.getEditDialogContainer();
        return dialog
            .locator('label')
            .filter({ hasText: /City/i })
            .locator('xpath=following::input[1]')
            .first();
    }

    getEditSaveButton() {
        const dialog = this.getEditDialogContainer();
        return dialog.getByRole('button', { name: /Update|Save/i }).first();
    }

    /** Generic inline field-validation error — matches whichever error-styling class the current build uses. */
    getInlineValidationError() {
        return this.page.locator('[role="alert"], .text-red-500, .text-destructive, [class*="error"]').first();
    }
}
