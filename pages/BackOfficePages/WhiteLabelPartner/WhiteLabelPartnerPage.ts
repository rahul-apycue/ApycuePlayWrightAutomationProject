import { Page, Locator } from '@playwright/test';

/**
 * Page Object for /backoffice/white-labels — white label partner list, Create/Edit form, and
 * the Deactivate/Reactivate reason-modal flow (same shape as Manage Hotels / Manage Reseller /
 * User Management, see the section below).
 */
export class WhiteLabelPartnerPage {

    private page: Page;

    private pageHeading: Locator;
    private searchInput: Locator;
    private partnerTable: Locator;
    private addPartnerButton: Locator;
    private noResultsMessage: Locator;
    private createFormHeading: Locator;
    private editFormHeading: Locator;
    private businessNameInput: Locator;
    private contactNameInput: Locator;
    private emailInput: Locator;
    private phoneInput: Locator;
    private websiteInput: Locator;
    private fullAddressInput: Locator;
    private countryCombobox: Locator;
    private stateInput: Locator;
    private zipCodeInput: Locator;
    private createWhiteLabelButton: Locator;
    private saveChangesButton: Locator;
    private formSubmitButton: Locator;
    private formCancelButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: /Manage White Labels|White Label Partner|Partners/i });
        this.searchInput = page.getByRole('textbox', { name: /Search/i }).first();
        this.partnerTable = page.locator('table, [role="table"], [class*="table"]').first();
        this.addPartnerButton = page.getByRole('button', { name: /Add|Create|New Partner/i });
        this.noResultsMessage = page.getByText(/No partners|No results|No data|No white labels found/i).first();
        this.createFormHeading = page.getByRole('heading', { name: /Create White Label|Create New White Label/i }).first();
        this.editFormHeading = page.getByRole('heading', { name: /Edit White Label|Update White Label/i }).first();
        this.businessNameInput = page.getByLabel(/Business Name/i).first();
        this.contactNameInput = page.getByLabel(/Contact Name/i).first();
        this.emailInput = page.getByLabel(/^Email/i).first();
        this.phoneInput = page.getByLabel(/^Phone/i).first();
        this.websiteInput = page.getByLabel(/Website/i).first();
        this.fullAddressInput = page.getByLabel(/Full Address/i).first();
        this.countryCombobox = page.locator('label').filter({ hasText: /^Country\s*\*?$/i }).locator('xpath=following::*[@role="combobox" or self::select][1]').first();
        this.stateInput = page.getByLabel(/State/i).first();
        this.zipCodeInput = page.getByLabel(/Zip Code/i).first();
        this.createWhiteLabelButton = page.getByRole('button', { name: /^Create White Label$/i }).first();
        this.saveChangesButton = page.getByRole('button', { name: /^Save Changes$|^Update White Label$/i }).first();
        this.formSubmitButton = page.getByRole('button', { name: /^(Create White Label|Save Changes|Update White Label)$/i }).first();
        this.formCancelButton = page.getByRole('button', { name: /^Cancel$/i }).first();
    }

    async goto() {
        await this.page.goto('/backoffice/white-labels');
    }

    async searchPartner(query: string) {
        await this.searchInput.fill(query);
        await this.page.waitForTimeout(2000);
    }

    async clearSearch() {
        await this.searchInput.clear();
        await this.page.waitForTimeout(1000);
    }

    /**
     * Polls (rather than a single wait) until the list has settled into one of its three
     * possible end states — has rows, an empty table shell, or a "no results" message —
     * since which one appears depends on data that isn't known ahead of time.
     */
    async waitForListContent(timeout = 20000) {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForLoadState('networkidle', { timeout: Math.min(timeout, 10000) }).catch(() => {});
        const start = Date.now();
        while (Date.now() - start < timeout) {
            const hasRows = await this.getTableRows().count().then(c => c > 0).catch(() => false);
            const hasTable = await this.partnerTable.isVisible().catch(() => false);
            const hasNoResults = await this.noResultsMessage.isVisible().catch(() => false);
            if (hasRows || hasTable || hasNoResults) {
                return;
            }
            await this.page.waitForTimeout(400);
        }
    }

    /** Same polling approach as waitForListContent(), but for the Create/Edit form having actually rendered. */
    async waitForFormContent(timeout = 20000) {
        const start = Date.now();
        while (Date.now() - start < timeout) {
            const createVisible = await this.createFormHeading.isVisible().catch(() => false);
            const editVisible = await this.editFormHeading.isVisible().catch(() => false);
            const businessVisible = await this.businessNameInput.isVisible().catch(() => false);
            const submitVisible = await this.formSubmitButton.isVisible().catch(() => false);
            if (((createVisible || editVisible) && submitVisible) || businessVisible) {
                return;
            }
            await this.page.waitForTimeout(400);
        }
    }

    /** Opens a combobox and picks a named option; falls back to keyboard nav if the option isn't found by role (covers non-Radix native <select> variants). */
    async selectComboboxOption(combobox: Locator, optionText: string) {
        await combobox.click();
        const option = this.page.getByRole('option', { name: new RegExp(`^${optionText}$`, 'i') }).first();
        if (await option.isVisible().catch(() => false)) {
            await option.click();
        } else {
            await this.page.keyboard.press('ArrowDown');
            await this.page.keyboard.press('Enter');
        }
    }

    getPageHeading() { return this.pageHeading; }
    getSearchInput() { return this.searchInput; }
    getPartnerTable() { return this.partnerTable; }
    getAddPartnerButton() { return this.addPartnerButton; }
    getNoResultsMessage() { return this.noResultsMessage; }
    getCreateFormHeading() { return this.createFormHeading; }
    getEditFormHeading() { return this.editFormHeading; }
    getBusinessNameInput() { return this.businessNameInput; }
    getContactNameInput() { return this.contactNameInput; }
    getEmailInput() { return this.emailInput; }
    getPhoneInput() { return this.phoneInput; }
    getWebsiteInput() { return this.websiteInput; }
    getFullAddressInput() { return this.fullAddressInput; }
    getCountryCombobox() { return this.countryCombobox; }
    getStateInput() { return this.stateInput; }
    getZipCodeInput() { return this.zipCodeInput; }
    getCreateWhiteLabelButton() { return this.createWhiteLabelButton; }
    getSaveChangesButton() { return this.saveChangesButton; }
    getFormSubmitButton() { return this.formSubmitButton; }
    getFormCancelButton() { return this.formCancelButton; }

    getTableRows() {
        return this.page.locator('table tbody tr, [role="row"]');
    }

    getEditButtons() {
        return this.page.getByRole('button', { name: /Edit/i });
    }

    getDeactivateButtons() {
        return this.page.getByRole('button', { name: /^Deactivate$/i });
    }

    getReactivateButtons() {
        return this.page.getByRole('button', { name: /^Reactivate$/i });
    }

    getRowByText(text: string) {
        const safe = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return this.page.locator('table tbody tr').filter({ has: this.page.getByText(new RegExp(safe, 'i')) }).first();
    }

    getRowDeactivateButton(row: Locator) {
        return row.getByRole('button', { name: /^Deactivate$/i });
    }

    getRowReactivateButton(row: Locator) {
        return row.getByRole('button', { name: /^Reactivate$/i });
    }

    // ==================== DEACTIVATE / REACTIVATE REASON MODAL ====================
    // Same Radix dialog component as Manage Hotels / Resellers — confirmed live
    // 2026-07-23: heading "Deactivate White Label" / "Reactivate White Label" (no emoji),
    // exactly ONE combobox inside the dialog, placeholder "Select reason for
    // (de)activation", buttons Cancel / Confirm (De|Re)activation / Close. The reason
    // combobox is scoped to the dialog directly rather than counted via XPath.
    getDialog() {
        return this.page.getByRole('dialog');
    }

    getDeactivateDialogHeading() {
        return this.getDialog().getByRole('heading', { name: /Deactivate White Label/i });
    }

    getReactivateDialogHeading() {
        return this.getDialog().getByRole('heading', { name: /Reactivate White Label/i });
    }

    /** Reason dropdown inside the Deactivate dialog. */
    getDeactivateReasonCombobox() {
        return this.getDialog().getByRole('combobox');
    }

    /** Reason dropdown inside the Reactivate dialog (separate locator from Deactivate's for readability, same markup shape). */
    getReactivateReasonCombobox() {
        return this.getDialog().getByRole('combobox');
    }

    /** Submits the Deactivate dialog — a no-op click (dialog stays open) if no reason is selected yet. */
    getConfirmDeactivationButton() {
        return this.getDialog().getByRole('button', { name: /Confirm Deactivation/i });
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
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.getReasonOption(reason).click();
        await this.fillSpecifyIfOther(reason);
        const confirmButton = action === 'deactivate' ? this.getConfirmDeactivationButton() : this.getConfirmReactivationButton();
        await confirmButton.click();
        await this.page.waitForTimeout(1500);
    }

    // Picks an arbitrary (not hardcoded) reason and confirms; returns the picked label so
    // the caller can assert against it. "Other" is now fully supported — when picked, its
    // required "Please specify" free-text field is filled with a test value.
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
}

