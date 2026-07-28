import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the Hotel-side Website Studio (/website/studio,
 * /website/studio/chat) — a chat-driven AI website generator. Confirmed live
 * 2026-07-24: reachable directly by URL for an authenticated hotel user; the
 * landing page's "Generate Website" button starts a chat that (1) shows a
 * card confirming the hotel's identity (Yes/No), (2) on Yes, shows a template
 * carousel with a "Confirm Template Selection" button, and (3) on confirm,
 * generates the site and shows a "Preview" button.
 */
export class WebsiteStudioPage {
    private page: Page;

    private pageHeading: Locator;
    private pageSubtext: Locator;
    private generateWebsiteButton: Locator;
    private chatLog: Locator;
    private confirmYesButton: Locator;
    private confirmNoButton: Locator;
    private confirmTemplateSelectionButton: Locator;
    private successHeading: Locator;
    private previewButton: Locator;
    private messageInput: Locator;
    private declineSupportMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: /Website Studio/i });
        this.pageSubtext = page.getByText(/Generate a stunning website in minutes/i);
        this.generateWebsiteButton = page.getByRole('button', { name: /^Generate Website$/i });
        this.chatLog = page.getByRole('log');
        // "Is this the one? Please confirm." card exposes bare Yes/No buttons — scope isn't
        // needed since this is the only Yes/No button pair on the page (the later "Yes" that
        // appears in chat history is plain text inside a message bubble, not a button).
        this.confirmYesButton = page.getByRole('button', { name: /^Yes$/i });
        this.confirmNoButton = page.getByRole('button', { name: /^No$/i });
        this.confirmTemplateSelectionButton = page.getByRole('button', { name: /^Confirm Template Selection$/i });
        this.successHeading = page.getByRole('heading', { name: /successfully generated/i });
        this.previewButton = page.getByRole('button', { name: /^Preview$/i });
        this.messageInput = page.getByPlaceholder(/Type your message/i);
        this.declineSupportMessage = page.getByText(/No worries, please contact our support person/i);
    }

    async goto() {
        await this.page.goto('/website/studio');
        // Confirmed live: a generic "Loading dashboard..." splash briefly covers the page after
        // any navigation into the authenticated app shell, including this route — wait it out
        // rather than asserting on the heading immediately and racing it.
        await this.pageHeading.waitFor({ state: 'visible', timeout: 20000 });
    }

    // Waits out the "Loading dashboard..." splash that can briefly cover any authenticated-app
    // navigation into this page (menu click, browser back, etc.), not just direct goto().
    async waitForLoaded() {
        await this.pageHeading.waitFor({ state: 'visible', timeout: 20000 });
    }

    async clickGenerateWebsite() {
        await this.generateWebsiteButton.click();
    }

    // Confirmed live: each template button's accessible name concatenates the thumbnail's alt
    // text with the visible label ("Template - 1 Template - 1"), so an anchored exact match
    // never hits — match unanchored instead.
    getTemplateOption(index: number) {
        return this.page.getByRole('button', { name: new RegExp(`Template - ${index}`, 'i') }).first();
    }

    async selectTemplate(index: number) {
        const option = this.getTemplateOption(index);
        await option.scrollIntoViewIfNeeded();
        // The template picker mounts in a momentarily disabled/settling state (buttons carry
        // `disabled` and the carousel is still transitioning) right as it first renders.
        // click()'s own actionability check already waits for enabled+stable — just give it a
        // longer timeout than the 15s default rather than pre-polling separately.
        await option.click({ timeout: 20000 });
    }

    async confirmHotelIdentity(confirm: boolean) {
        await (confirm ? this.confirmYesButton : this.confirmNoButton).click({ timeout: 20000 });
    }

    async confirmTemplateSelection() {
        // Same brief mount-in disabled window as the individual template options.
        await this.confirmTemplateSelectionButton.click({ timeout: 20000 });
    }

    getPageHeading() { return this.pageHeading; }
    getPageSubtext() { return this.pageSubtext; }
    getGenerateWebsiteButton() { return this.generateWebsiteButton; }
    getChatLog() { return this.chatLog; }
    getConfirmYesButton() { return this.confirmYesButton; }
    getConfirmNoButton() { return this.confirmNoButton; }
    getConfirmTemplateSelectionButton() { return this.confirmTemplateSelectionButton; }
    getSuccessHeading() { return this.successHeading; }
    getPreviewButton() { return this.previewButton; }
    getMessageInput() { return this.messageInput; }
    getDeclineSupportMessage() { return this.declineSupportMessage; }
}
