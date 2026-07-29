import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the Hotel-side Website Builder (/website/builder) — lists every
 * website "template" instance Website Studio has generated for the current property and lets
 * the user manage them. Confirmed live 2026-07-27: each card shows a thumbnail, an editable
 * name, Status/Created/Modified, and an Edit / Preview-or-Visit / Publish-or-Unpublish / more
 * (⋮) button row. A property has exactly one public slug — publishing a card silently unpublishes
 * whichever card was previously published, so at most one card is ever Published at a time.
 */
export class WebsiteBuilderPage {
    private page: Page;

    private pageHeading: Locator;
    private cards: Locator;
    private loadingWebsitesText: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: /^Website Builder$/i });
        this.cards = page.locator('div.p-4.relative.bg-card');
        // The heading renders immediately, but the card grid itself loads asynchronously behind
        // this separate "Loading websites..." placeholder - confirmed live 2026-07-27 as a distinct
        // second loading state from the generic "Loading dashboard..." app-shell splash.
        this.loadingWebsitesText = page.getByText('Loading websites...');
    }

    async goto() {
        await this.page.goto('/website/builder');
        await this.waitForLoaded();
    }

    async waitForLoaded() {
        await this.pageHeading.waitFor({ state: 'visible', timeout: 20000 });
        await this.loadingWebsitesText.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => { });
    }

    getPageHeading() { return this.pageHeading; }
    getCards() { return this.cards; }

    async getCardCount(): Promise<number> {
        return this.cards.count();
    }

    async getCardNames(): Promise<string[]> {
        return this.page.locator('h3').allTextContents();
    }

    // The first template whose name doesn't already start with "Copy of" - a stable source to
    // duplicate from in tests, so a leftover disposable copy from an earlier run (if cleanup
    // ever failed) never gets copied-of-a-copy instead of a real template.
    async getFirstOriginalCardName(): Promise<string> {
        const names = await this.getCardNames();
        const original = names.find(n => !n.startsWith('Copy of'));
        if (!original) throw new Error('No original (non-copy) template found on Website Builder to duplicate from.');
        return original;
    }

    // Exact-match card lookup by its current display name, resolved to the first match. The app
    // does not disambiguate "Make a copy" output (two copies of the same source are both
    // literally named "Copy of X" - confirmed live), so name collisions are possible if a
    // disposable copy from an earlier run wasn't cleaned up; .first() keeps that a non-fatal,
    // deterministic pick rather than a strict-mode crash. Not safe to reuse across a rename
    // action on the SAME card (the h3 this depends on is replaced by an input mid-rename) — see
    // renameCard(), which resolves the card by position instead for that reason.
    getCardByName(name: string): Locator {
        const heading = this.page.locator('h3').filter({ hasText: new RegExp(`^${escapeRegExp(name)}$`) });
        return this.cards.filter({ has: heading }).first();
    }

    async getCardStatus(name: string): Promise<'Published' | 'Unpublished'> {
        const text = await this.getCardByName(name).innerText();
        return text.includes('Unpublished') ? 'Unpublished' : 'Published';
    }

    // Returns the name of the one currently-Published card, or null if none is published.
    async getPublishedCardName(): Promise<string | null> {
        for (const name of await this.getCardNames()) {
            if (await this.getCardStatus(name) === 'Published') return name;
        }
        return null;
    }

    getDeleteButton(name: string): Locator {
        return this.getCardByName(name).locator('button:has(span:text("delete"))');
    }

    // Icon text glyphs (material-symbols) contribute to the accessible name alongside the label,
    // e.g. "edit Edit" / "visibility Preview" — same quirk documented on Website Studio's template
    // buttons — so these match unanchored rather than exact.
    getEditButton(name: string): Locator {
        return this.getCardByName(name).getByRole('button', { name: /Edit/i });
    }

    getPreviewButton(name: string): Locator {
        return this.getCardByName(name).getByRole('button', { name: /Preview/i });
    }

    getVisitButton(name: string): Locator {
        return this.getCardByName(name).getByRole('button', { name: /Visit/i });
    }

    // Publish/Unpublish use aria-hidden lucide SVG icons (no text glyph), so their accessible
    // name is the clean, unprefixed label — safe to match exactly, which also avoids "Publish"
    // matching as a substring of "Unpublish".
    getPublishButton(name: string): Locator {
        return this.getCardByName(name).getByRole('button', { name: /^Publish$/i });
    }

    getUnpublishButton(name: string): Locator {
        return this.getCardByName(name).getByRole('button', { name: /^Unpublish$/i });
    }

    getEllipsisButton(name: string): Locator {
        return this.getCardByName(name).locator('button[aria-haspopup="menu"]');
    }

    getRenamePencil(name: string): Locator {
        return this.getCardByName(name).locator('h3 + button').first();
    }

    getEditorAllPagesHeading(): Locator {
        return this.page.getByText('All Pages', { exact: true });
    }

    getDialog(): Locator {
        return this.page.getByRole('dialog');
    }

    // Cancels whichever confirmation dialog (Delete/Publish/Unpublish) is currently open,
    // without taking the destructive/state-changing action.
    async cancelDialog() {
        await this.getDialog().getByRole('button', { name: /^Cancel$/i }).click();
    }

    // Opens the inline rename field without committing anything - pairs with
    // getActiveRenameInput() for tests that need to control the commit/discard step themselves
    // (Enter/blur commit, Escape discards - see renameCard() for the all-in-one Enter-commit path).
    async openRenamePencil(name: string) {
        await this.getRenamePencil(name).click({ force: true });
    }

    getActiveRenameInput(): Locator {
        return this.page.locator('input[maxlength="30"]').first();
    }

    async deleteCard(name: string) {
        await this.getDeleteButton(name).click();
        const dialog = this.page.getByRole('dialog');
        await dialog.getByRole('button', { name: /^Delete$/i }).click();
    }

    // Opens the Publish confirmation dialog and confirms it. Whichever card was previously
    // Published (if any) becomes Unpublished as a side effect — there is only one public slug
    // per property.
    async publishCard(name: string) {
        await this.getPublishButton(name).click();
        const dialog = this.page.getByRole('dialog');
        await dialog.getByRole('button', { name: /^Publish$/i }).click();
    }

    async unpublishCard(name: string) {
        await this.getUnpublishButton(name).click();
        const dialog = this.page.getByRole('dialog');
        await dialog.getByRole('button', { name: /^Unpublish$/i }).click();
    }

    // The only item in the ⋮ menu. Creates a fast (~4s), non-AI duplicate named
    // "Copy of {name}", always created Unpublished — confirmed live not to spend one of the
    // Website Studio 12-generation slots (no chat pipeline is involved).
    async makeCopy(name: string) {
        await this.getEllipsisButton(name).click();
        await this.page.getByRole('menuitem', { name: 'Make a copy' }).click();
    }

    async clickEdit(name: string) {
        await this.getEditButton(name).click();
    }

    async clickPreview(name: string) {
        await this.getPreviewButton(name).click();
    }

    async clickVisit(name: string) {
        await this.getVisitButton(name).click();
    }

    // Renames by card POSITION, not name — the pencil click swaps the h3 for an <input> in
    // place, so a locator that depends on matching the OLD name text goes stale the instant the
    // input appears. Resolving the card index once up front sidesteps that.
    async renameCard(currentName: string, newName: string) {
        const names = await this.getCardNames();
        const index = names.indexOf(currentName);
        const card = this.cards.nth(index);
        await card.locator('h3 + button').first().click({ force: true });
        const input = card.locator('input').first();
        await input.fill(newName);
        await input.press('Enter');
    }
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
