import { Page, Locator } from '@playwright/test';
import { expectAnyVisible, settleAfterSearch } from '../../shared/wait-utils';
import { ListPageBase } from '../shared/ListPageBase';

/**
 * Page Object for /backoffice/users — Back Office staff user list, Create/Edit form (role,
 * hotel access, module-access checkboxes), and Deactivate/Reactivate. Distinct from the Hotel
 * suite's per-property users — this manages admin-side accounts only.
 *
 * Extends the plain ListPageBase, not ReasonModalListPageBase (see that class's own comment) —
 * this is the one page where Deactivate and Reactivate aren't symmetric: Reactivate has no
 * reason step at all (confirmed live 2026-07-24), so it keeps its own deactivateWithReason()/
 * confirmReactivation() below rather than the generic select(Any)ReasonAndConfirm() the other
 * three list pages share.
 */
export class UserManagementPage extends ListPageBase {

    readonly pageHeading: Locator;
    readonly searchInput: Locator;
    readonly userTable: Locator;
    readonly usersSummary: Locator;
    readonly addUserButton: Locator;
    readonly noResultsMessage: Locator;
    readonly paginationNext: Locator;
    readonly paginationPrev: Locator;
    readonly createUserFormHeading: Locator;
    readonly editUserFormHeading: Locator;
    readonly editUserFormSubtitle: Locator;
    readonly roleCombobox: Locator;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly emailInput: Locator;
    readonly usernameInput: Locator;
    readonly assignHotelInput: Locator;
    readonly assignHotelsByCountryCombobox: Locator;
    readonly removeHotelInput: Locator;
    readonly formCancelButton: Locator;
    readonly formCreateUserButton: Locator;
    readonly formSaveChangesButton: Locator;
    readonly formSubmitButton: Locator;
    readonly basicInformationHeading: Locator;
    readonly hotelAccessHeading: Locator;
    readonly moduleAccessHeading: Locator;
    readonly usernameReadonlyHint: Locator;

    constructor(page: Page) {
        super(page, 'User');

        this.pageHeading = page.getByRole('heading', { name: /User Management|Manage Users|Users/i });
        this.searchInput = page.getByPlaceholder(/search/i);
        this.userTable = page.locator('main table, main [role="table"]').first();
        this.usersSummary = page.getByText(/Showing\s+\d+\s+to\s+\d+\s+of\s+\d+\s+users/i).first();
        this.addUserButton = page.getByRole('button', { name: /Add|Create|Invite|New User/i });
        this.noResultsMessage = page.getByText(/No users|No results|No data|0 users/i).first();
        this.paginationNext = page.getByRole('button', { name: /Next|>/i });
        this.paginationPrev = page.getByRole('button', { name: /Previous|Prev|</i });
        this.createUserFormHeading = page.getByRole('heading', { name: /Create New User|Create User/i }).first();
        this.editUserFormHeading = page.getByRole('heading', { name: /Edit User/i }).first();
        this.editUserFormSubtitle = page.getByText(/Update user account details and permissions for/i).first();
        this.roleCombobox = page.locator('label').filter({ hasText: /^Role\s*\*?$/i }).locator('xpath=following::*[@role="combobox"][1]').first();
        this.firstNameInput = page.getByLabel(/First Name/i).first();
        this.lastNameInput = page.getByLabel(/Last Name/i).first();
        this.emailInput = page.getByLabel(/^Email/i).first();
        this.usernameInput = page.getByLabel(/Username/i).first();
        this.assignHotelInput = page.getByPlaceholder(/Enter hotel codes.*1,\s*5,\s*25/i).first();
        this.assignHotelsByCountryCombobox = page.locator('label').filter({ hasText: /Assign Hotels by Country/i }).locator('xpath=following::*[@role="combobox"][1]').first();
        this.removeHotelInput = page.getByPlaceholder(/Enter hotel codes.*2,\s*3/i).first();
        this.formCancelButton = page.getByRole('button', { name: /^Cancel$/i }).first();
        this.formCreateUserButton = page.locator('form').getByRole('button', { name: /^Create User$/i }).first();
        this.formSaveChangesButton = page.locator('form').getByRole('button', { name: /^Save Changes$/i }).first();
        this.formSubmitButton = page.locator('form').getByRole('button', { name: /^(Create User|Save Changes)$/i }).first();
        this.basicInformationHeading = page.getByRole('heading', { name: /Basic Information/i }).first();
        this.hotelAccessHeading = page.getByRole('heading', { name: /Hotel Access/i }).first();
        this.moduleAccessHeading = page.getByRole('heading', { name: /Module Access/i }).first();
        this.usernameReadonlyHint = page.getByText(/Username cannot be changed after creation/i).first();
    }

    async goto() {
        await this.page.goto('/backoffice/users');
    }

    async searchUser(query: string) {
        await this.searchInput.fill(query);
        await settleAfterSearch(this.page, this.getTableRows());
    }

    async clearSearch() {
        await this.searchInput.clear();
        await settleAfterSearch(this.page, this.getTableRows());
    }

    /**
     * Waits for the user list to reach one of its legitimate end states — a rendered table, the
     * "Showing N users" summary, or a "no results" message — and throws naming all three if none
     * appears. Which one it is depends on data that isn't known ahead of time.
     */
    async waitForListContent(timeout = 20000) {
        await this.page.waitForLoadState('domcontentloaded');
        await expectAnyVisible([this.userTable, this.usersSummary, this.noResultsMessage], timeout);
    }

    /** Waits for the Create/Edit User form to have actually rendered; throws if it never does. */
    async waitForCreateUserFormContent(timeout = 20000) {
        await expectAnyVisible([this.firstNameInput, this.formSubmitButton], timeout);
    }

    /**
     * Selects an option from a Radix-style combobox.
     */
    async selectComboboxOption(combobox: Locator, optionText: string) {
        await combobox.click();
        const option = this.page.getByRole('option', { name: new RegExp(`^${optionText}$`, 'i') }).first();
        await option.waitFor({ state: 'visible', timeout: 10000 });
        await option.click();
    }

    getTableRows() {
        return this.page.locator('table tbody tr, [role="row"]');
    }

    /** Last-cell action buttons EXCLUDING Deactivate/Reactivate (which live in the same cell) — isolates just the Edit control. */
    getEditButtons() {
        return this.page
            .locator('table tbody tr td:last-child button, table tbody tr td [role="button"]')
            .filter({ hasNotText: /Deactivate|Reactivate/i });
    }

    getDeleteButtons() {
        return this.page.getByRole('button', { name: /Delete|Remove/i });
    }

    getRoleDropdowns() {
        return this.page.getByRole('combobox');
    }

    // ==================== DEACTIVATE / REACTIVATE MODAL ====================
    // getDialog(), getDeactivate/ReactivateDialogHeading(), getDeactivateReasonCombobox(),
    // getConfirmDeactivation/ReactivationButton(), getDialogCancel/CloseButton(), getRowByText(),
    // and getRowDeactivate/ReactivateButton() are inherited from ListPageBase — same Radix dialog
    // component as Manage Hotels / Resellers / White Labels, with one difference confirmed live
    // 2026-07-24: the Deactivate dialog has a required reason combobox, but the Reactivate
    // dialog does NOT (just Cancel / Confirm Reactivation / Close) — which is why this class
    // extends the plain ListPageBase rather than ReasonModalListPageBase and keeps its own
    // deactivateWithReason()/confirmReactivation() below instead of the generic
    // select(Any)ReasonAndConfirm() the other three list pages share.

    /** Full Deactivate flow: open the reason dropdown, pick the given reason by label, confirm. */
    async deactivateWithReason(reason: string) {
        await this.getDeactivateReasonCombobox().click();
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.page.getByRole('option', { name: reason }).first().click();
        await this.getConfirmDeactivationButton().click();
        await this.getDialog().waitFor({ state: 'hidden', timeout: 15000 });
    }

    /** Full Reactivate flow — just a confirm click, no reason step (unlike Deactivate). */
    async confirmReactivation() {
        await this.getConfirmReactivationButton().click();
        // Dialog closing is the app's own confirmation that the action was accepted; if it stays
        // open the confirm was silently rejected, which is a real failure worth throwing on.
        await this.getDialog().waitFor({ state: 'hidden', timeout: 15000 });
    }

    /** One of the Create/Edit form's per-module access checkboxes (e.g. "Create Hotel", "Manage Reseller"), found by its adjacent label text. */
    getModuleAccessCheckbox(label: string) {
        return this.page
            .locator('div.flex.flex-row.items-start.space-x-3.space-y-0')
            .filter({ has: this.page.getByText(new RegExp(`^${label}$`, 'i')) })
            .getByRole('checkbox')
            .first();
    }

    getAssignAllHotelAccessCheckbox() {
        return this.page
            .locator('div.flex.flex-row.items-start.space-x-3.space-y-0')
            .filter({ has: this.page.getByText(/^Assign All Hotel Access$/i) })
            .getByRole('checkbox')
            .first();
    }
}
