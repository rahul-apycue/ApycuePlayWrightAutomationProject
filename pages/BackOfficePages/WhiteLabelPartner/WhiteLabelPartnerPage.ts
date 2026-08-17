import { Page, Locator } from '@playwright/test';
import { expectAnyVisible, settleAfterSearch } from '../../shared/wait-utils';
import { ReasonModalListPageBase } from '../shared/ListPageBase';

/**
 * Page Object for /backoffice/white-labels — white label partner list, Create/Edit form, and
 * the Deactivate/Reactivate reason-modal flow (same shape as Manage Hotels / Manage Reseller /
 * User Management, see ListPageBase for the extracted parts).
 */
export class WhiteLabelPartnerPage extends ReasonModalListPageBase {

    readonly pageHeading: Locator;
    readonly searchInput: Locator;
    readonly partnerTable: Locator;
    readonly addPartnerButton: Locator;
    readonly noResultsMessage: Locator;
    readonly createFormHeading: Locator;
    readonly editFormHeading: Locator;
    readonly businessNameInput: Locator;
    readonly contactNameInput: Locator;
    readonly emailInput: Locator;
    readonly phoneInput: Locator;
    readonly websiteInput: Locator;
    readonly fullAddressInput: Locator;
    readonly countryCombobox: Locator;
    readonly stateInput: Locator;
    readonly zipCodeInput: Locator;
    readonly createWhiteLabelButton: Locator;
    readonly saveChangesButton: Locator;
    readonly formSubmitButton: Locator;
    readonly formCancelButton: Locator;

    constructor(page: Page) {
        super(page, 'White Label');

        this.pageHeading = page.getByRole('heading', { name: /Manage White Labels|White Label Partner|Partners/i });
        this.searchInput = page.getByRole('textbox', { name: /Search/i }).first();
        // Confirmed live 2026-08-17: a real <table> element (shadcn/ui's Table component,
        // class "w-full caption-bottom text-sm"), not a role="table"/class-substring stand-in.
        this.partnerTable = page.locator('table').first();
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
        await settleAfterSearch(this.page, this.getTableRows());
    }

    async clearSearch() {
        await this.searchInput.clear();
        await settleAfterSearch(this.page, this.getTableRows());
    }

    /**
     * Waits for the list to reach one of its legitimate end states — a rendered table (with or
     * without rows) or a "no results" message — and throws naming both if neither appears.
     * Which one it is depends on data that isn't known ahead of time; that's why it asserts the
     * union rather than any single one.
     */
    async waitForListContent(timeout = 20000) {
        await this.page.waitForLoadState('domcontentloaded');
        await expectAnyVisible([this.partnerTable, this.noResultsMessage], timeout);
    }

    /** Waits for the Create/Edit form to have actually rendered; throws if it never does. */
    async waitForFormContent(timeout = 20000) {
        await expectAnyVisible([this.businessNameInput, this.formSubmitButton], timeout);
    }

    /**
     * Opens a combobox and picks the named option.
     *
     * Deliberately strict: this previously fell back to ArrowDown+Enter when the named option
     * wasn't found, which silently selected whatever happened to be first in the list. A test
     * asking for "India" and quietly getting "Afghanistan" still passed. Now a missing option
     * fails the test and says which option was missing.
     */
    async selectComboboxOption(combobox: Locator, optionText: string) {
        await combobox.click();
        const option = this.page.getByRole('option', { name: new RegExp(`^${optionText}$`, 'i') }).first();
        await option.click();
    }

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

    // ==================== DEACTIVATE / REACTIVATE REASON MODAL ====================
    // getDialog(), getDeactivate/ReactivateDialogHeading(), the reason-combobox getters,
    // getConfirmDeactivation/ReactivationButton(), getDialogCancel/CloseButton(),
    // getReasonOption(), getSpecifyReasonInput(), selectReasonAndConfirm(),
    // selectAnyReasonAndConfirm(), getRowByText(), and getRowDeactivate/ReactivateButton() are
    // inherited from ReasonModalListPageBase — this component is byte-for-byte identical across
    // Manage Hotels / Manage Reseller / White Label Partner (confirmed live 2026-07-23), only
    // the entity name in the dialog heading differs, which the base class templates from
    // 'White Label' passed to super() above.
}
