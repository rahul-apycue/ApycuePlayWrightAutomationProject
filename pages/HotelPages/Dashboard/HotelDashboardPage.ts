import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Hotel Dashboard interactions and locators.
 * Scoped narrowly to what the Hotel Login test suite needs (session/logout);
 * the dashboard's own feature areas are out of scope here.
 */
export class HotelDashboardPage {
    private page: Page;

    private avatarButton: Locator;
    private logoutMenuItem: Locator;

    constructor(page: Page) {
        this.page = page;

        this.avatarButton = page.locator('button[aria-haspopup="menu"]').filter({ hasText: 'AU' });
        this.logoutMenuItem = page.getByRole('menuitem', { name: /Logout/i });
    }

    async openAccountMenu() {
        await this.avatarButton.click();
    }

    async logout() {
        await this.openAccountMenu();
        await this.logoutMenuItem.click();
    }

    getAvatarButton() { return this.avatarButton; }
    getLogoutMenuItem() { return this.logoutMenuItem; }
}
