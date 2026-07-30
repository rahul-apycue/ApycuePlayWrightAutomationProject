import { Page, Locator } from '@playwright/test';

/**
 * Page Object for /backoffice/users — Back Office staff user list, Create/Edit form (role,
 * hotel access, module-access checkboxes), and Deactivate/Reactivate. Distinct from the Hotel
 * suite's per-property users — this manages admin-side accounts only.
 */
export class UserManagementPage {

    private page: Page;

    private pageHeading: Locator;
    private searchInput: Locator;
    private userTable: Locator;
    private usersSummary: Locator;
    private addUserButton: Locator;
    private noResultsMessage: Locator;
    private paginationNext: Locator;
    private paginationPrev: Locator;
    private createUserFormHeading: Locator;
    private editUserFormHeading: Locator;
    private editUserFormSubtitle: Locator;
    private roleCombobox: Locator;
    private firstNameInput: Locator;
    private lastNameInput: Locator;
    private emailInput: Locator;
    private usernameInput: Locator;
    private assignHotelInput: Locator;
    private assignHotelsByCountryCombobox: Locator;
    private removeHotelInput: Locator;
    private formCancelButton: Locator;
    private formCreateUserButton: Locator;
    private formSaveChangesButton: Locator;
    private formSubmitButton: Locator;
    private basicInformationHeading: Locator;
    private hotelAccessHeading: Locator;
    private moduleAccessHeading: Locator;
    private usernameReadonlyHint: Locator;

    constructor(page: Page) {
        this.page = page;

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
        await this.page.waitForTimeout(2000);
    }

    async clearSearch() {
        await this.searchInput.clear();
        await this.page.waitForTimeout(1000);
    }

    /**
     * Waits for user list area to finish initial loading and show a stable state.
     * Stable state means: table rows, summary, empty-state message, or action controls appear.
     */
    async waitForListContent(timeout = 20000) {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForLoadState('networkidle', { timeout: Math.min(timeout, 10000) }).catch(() => {});

        const start = Date.now();
        while (Date.now() - start < timeout) {
            const hasRows = await this.getTableRows().count().then(c => c > 0).catch(() => false);
            const hasSummary = await this.usersSummary.isVisible().catch(() => false);
            const hasNoResults = await this.noResultsMessage.isVisible().catch(() => false);
            const hasActionButton = await this.page.getByRole('button', { name: /Deactivate|Reactivate/i }).first().isVisible().catch(() => false);
            const hasActionText = await this.page.getByText(/Deactivate|Reactivate/i).first().isVisible().catch(() => false);
            const hasTableVisible = await this.userTable.isVisible().catch(() => false);

            if (hasRows || hasSummary || hasNoResults || hasActionButton || hasActionText || hasTableVisible) {
                return;
            }

            await this.page.waitForTimeout(500);
        }
    }

    /** Same polling approach as waitForListContent(), but for the Create/Edit User form having actually rendered. */
    async waitForCreateUserFormContent(timeout = 20000) {
        const start = Date.now();
        while (Date.now() - start < timeout) {
            const headingVisible = await this.createUserFormHeading.isVisible().catch(() => false);
            const editHeadingVisible = await this.editUserFormHeading.isVisible().catch(() => false);
            const firstNameVisible = await this.firstNameInput.isVisible().catch(() => false);
            const roleVisible = await this.roleCombobox.isVisible().catch(() => false);
            const submitVisible = await this.formSubmitButton.isVisible().catch(() => false);

            if (((headingVisible || editHeadingVisible) && submitVisible) || (firstNameVisible && roleVisible)) {
                return;
            }

            await this.page.waitForTimeout(400);
        }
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

    getPageHeading() { return this.pageHeading; }
    getSearchInput() { return this.searchInput; }
    getUserTable() { return this.userTable; }
    getUsersSummary() { return this.usersSummary; }
    getAddUserButton() { return this.addUserButton; }
    getNoResultsMessage() { return this.noResultsMessage; }
    getPaginationNext() { return this.paginationNext; }
    getPaginationPrev() { return this.paginationPrev; }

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

    getCreateUserFormHeading() { return this.createUserFormHeading; }
    getEditUserFormHeading() { return this.editUserFormHeading; }
    getEditUserFormSubtitle() { return this.editUserFormSubtitle; }
    getRoleCombobox() { return this.roleCombobox; }
    getFirstNameInput() { return this.firstNameInput; }
    getLastNameInput() { return this.lastNameInput; }
    getEmailInput() { return this.emailInput; }
    getUsernameInput() { return this.usernameInput; }
    getAssignHotelInput() { return this.assignHotelInput; }
    getAssignHotelsByCountryCombobox() { return this.assignHotelsByCountryCombobox; }
    getRemoveHotelInput() { return this.removeHotelInput; }
    getFormCancelButton() { return this.formCancelButton; }
    getFormCreateUserButton() { return this.formCreateUserButton; }
    getFormSaveChangesButton() { return this.formSaveChangesButton; }
    getFormSubmitButton() { return this.formSubmitButton; }
    getBasicInformationHeading() { return this.basicInformationHeading; }
    getHotelAccessHeading() { return this.hotelAccessHeading; }
    getModuleAccessHeading() { return this.moduleAccessHeading; }
    getUsernameReadonlyHint() { return this.usernameReadonlyHint; }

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

    // ==================== DEACTIVATE / REACTIVATE MODAL ====================
    // Same Radix dialog component as Manage Hotels / Resellers / White Labels, with one
    // difference confirmed live 2026-07-24: the Deactivate dialog has a required reason
    // combobox, but the Reactivate dialog does NOT — it's just Cancel / Confirm Reactivation / Close.
    getDialog() {
        return this.page.getByRole('dialog');
    }

    getDeactivateDialogHeading() {
        return this.getDialog().getByRole('heading', { name: /Deactivate User/i });
    }

    getReactivateDialogHeading() {
        return this.getDialog().getByRole('heading', { name: /Reactivate User/i });
    }

    /** Reason dropdown inside the Deactivate dialog — Reactivate has no equivalent (see block comment above). */
    getDeactivateReasonCombobox() {
        return this.getDialog().getByRole('combobox');
    }

    /** Submits the Deactivate dialog — a no-op click (dialog stays open) if no reason is selected yet. */
    getConfirmDeactivationButton() {
        return this.getDialog().getByRole('button', { name: /Confirm Deactivation/i });
    }

    /** Submits the Reactivate dialog directly — no reason step to complete first. */
    getConfirmReactivationButton() {
        return this.getDialog().getByRole('button', { name: /Confirm Reactivation/i });
    }

    getDialogCancelButton() {
        return this.getDialog().getByRole('button', { name: /^Cancel$/i });
    }

    /** Full Deactivate flow: open the reason dropdown, pick the given reason by label, confirm. */
    async deactivateWithReason(reason: string) {
        await this.getDeactivateReasonCombobox().click();
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.page.getByRole('option', { name: reason }).first().click();
        await this.getConfirmDeactivationButton().click();
        await this.page.waitForTimeout(1200);
    }

    /** Full Reactivate flow — just a confirm click, no reason step (unlike Deactivate). */
    async confirmReactivation() {
        await this.getConfirmReactivationButton().click();
        await this.page.waitForTimeout(1200);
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
