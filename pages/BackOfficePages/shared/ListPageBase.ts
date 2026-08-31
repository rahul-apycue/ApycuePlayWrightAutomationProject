import { Page, Locator } from '@playwright/test';

/**
 * Shared surface for the Back Office pages that all wrap the SAME Radix Deactivate/Reactivate
 * reason-modal component (Manage Hotels, Manage Reseller, White Label Partner, User Management —
 * see CLAUDE.md's "Deactivate/Reactivate reason modal" section). Confirmed live 2026-07-23/24:
 * same dialog shell, same "Cancel / Confirm (De|Re)activation / Close" buttons, same row-scoped
 * Deactivate/Reactivate buttons — differing only in the entity name baked into the dialog
 * heading, and (for User Management only) whether Reactivate has a reason step at all, see
 * ReasonModalListPageBase below for that split.
 *
 * Extracted from four page objects that were byte-for-byte identical in this area (~90 lines
 * each). Nothing about search/list/form behavior lives here — only the dialog/row machinery that
 * was already duplicated verbatim four times.
 */
export class ListPageBase {
    protected page: Page;
    private entityLabel: string;

    constructor(page: Page, entityLabel: string) {
        this.page = page;
        this.entityLabel = entityLabel;
    }

    /** The currently-open Radix dialog, whatever its content — Deactivate/Reactivate/Edit all use this shell. */
    getDialog(): Locator {
        return this.page.getByRole('dialog');
    }

    // Not anchored: some builds prefix the heading with a decorative icon (e.g. Manage Hotels'
    // "⚠️ Deactivate Hotel"), which an exact ^...$ match would miss.
    getDeactivateDialogHeading(): Locator {
        return this.getDialog().getByRole('heading', { name: new RegExp(`Deactivate ${this.entityLabel}`, 'i') });
    }

    getReactivateDialogHeading(): Locator {
        return this.getDialog().getByRole('heading', { name: new RegExp(`Reactivate ${this.entityLabel}`, 'i') });
    }

    /** Reason dropdown inside the Deactivate dialog — every one of these four pages has this. */
    getDeactivateReasonCombobox(): Locator {
        return this.getDialog().getByRole('combobox');
    }

    /** Submits the Deactivate dialog — a no-op click (dialog stays open) if no reason is selected yet. */
    getConfirmDeactivationButton(): Locator {
        return this.getDialog().getByRole('button', { name: /Confirm Deactivation/i });
    }

    /** Submits the Reactivate dialog. */
    getConfirmReactivationButton(): Locator {
        return this.getDialog().getByRole('button', { name: /Confirm Reactivation/i });
    }

    getDialogCancelButton(): Locator {
        return this.getDialog().getByRole('button', { name: /^Cancel$/i });
    }

    // The dialog's "X" dismiss control (accessible name "Close"), separate from Cancel.
    getDialogCloseButton(): Locator {
        return this.getDialog().getByRole('button', { name: /^Close$/i });
    }

    /** A specific option inside the currently-open reason dropdown, matched by its label. */
    getReasonOption(name: string | RegExp): Locator {
        return this.page.getByRole('option', { name });
    }

    // The free-text "Please specify" field (a textarea) that only appears once the "Other"
    // reason is selected. Placeholder is "Enter specific reason for (de|re)activation...".
    getSpecifyReasonInput(): Locator {
        return this.getDialog().getByPlaceholder(/Enter specific reason/i);
    }

    // Selecting "Other" reveals a required "Please specify" textarea; confirming without filling
    // it silently fails. Fill it with a test value, but only for the "Other" option.
    protected async fillSpecifyIfOther(reason: string): Promise<void> {
        if (/^Other$/i.test(reason)) {
            await this.getSpecifyReasonInput().fill('Testing Purpose');
        }
    }

    /** Scoped to a specific row — every Active row shows exactly this button, never Reactivate. */
    getRowDeactivateButton(row: Locator): Locator {
        return row.getByRole('button', { name: /^Deactivate$/i });
    }

    /** Scoped to a specific row — every Inactive row shows exactly this button, never Deactivate. */
    getRowReactivateButton(row: Locator): Locator {
        return row.getByRole('button', { name: /^Reactivate$/i });
    }

    /** The first `<table><tbody><tr>` row whose text matches — the row markup all four pages share. */
    getRowByText(text: string): Locator {
        const safe = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return this.page.locator('table tbody tr').filter({ has: this.page.getByText(new RegExp(safe, 'i')) }).first();
    }
}

/**
 * Adds the full symmetric Deactivate+Reactivate reason flow — BOTH actions require picking a
 * reason from the dialog's combobox. This is Manage Hotels / Manage Reseller / White Label
 * Partner's shape.
 *
 * Deliberately NOT part of ListPageBase: User Management's Reactivate dialog has no reason step
 * at all (confirmed live 2026-07-24 — Deactivate does, Reactivate is a bare Confirm Reactivation
 * click, the one page where the two actions aren't symmetric — see CLAUDE.md). Putting
 * selectAnyReasonAndConfirm('reactivate') here and letting UserManagementPage inherit it would
 * let a future test call it and hang against a combobox that doesn't exist there. User
 * Management extends ListPageBase directly and keeps its own bespoke deactivateWithReason()/
 * confirmReactivation() instead of these two.
 */
export class ReasonModalListPageBase extends ListPageBase {

    /** Reason dropdown inside the Reactivate dialog — same markup shape as Deactivate's, separate locator for readability. */
    getReactivateReasonCombobox(): Locator {
        return this.getDialog().getByRole('combobox');
    }

    /** Opens the given action's reason dropdown, picks a SPECIFIC reason by label, and confirms. */
    async selectReasonAndConfirm(action: 'deactivate' | 'reactivate', reason: string): Promise<void> {
        const combobox = action === 'deactivate' ? this.getDeactivateReasonCombobox() : this.getReactivateReasonCombobox();
        await combobox.click();
        // Wait for the dropdown to actually render before clicking a specific option by name —
        // without this, a slow render under real network latency can make the click silently
        // miss, which is exactly the kind of thing that leaves a shared test entity stuck in the
        // wrong state when this runs inside cleanup (ensureActive).
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.getReasonOption(reason).click();
        await this.fillSpecifyIfOther(reason);
        const confirmButton = action === 'deactivate' ? this.getConfirmDeactivationButton() : this.getConfirmReactivationButton();
        await confirmButton.click();
        // The dialog closing is the app's own signal that the action was accepted. A dialog that
        // stays open means the confirm was silently rejected (see CLAUDE.md) — a real failure,
        // so let it throw here rather than sleeping and reporting a confusing error later.
        await this.getDialog().waitFor({ state: 'hidden', timeout: 15000 });
    }

    // Picks an arbitrary (not hardcoded) reason and confirms; returns the picked label so the
    // caller can assert against it. "Other" is fully supported — when picked, its required
    // "Please specify" free-text field is filled with a test value.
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
        // The dialog closing is the app's own signal that the action was accepted — see the note
        // in selectReasonAndConfirm() above.
        await this.getDialog().waitFor({ state: 'hidden', timeout: 15000 });
        return pickedReason;
    }
}
