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
    private changePasswordMenuItem: Locator;

    constructor(page: Page) {
        this.page = page;

        this.avatarButton = page.locator('button[aria-haspopup="menu"]').filter({ hasText: 'AU' });
        this.logoutMenuItem = page.getByRole('menuitem', { name: /Logout/i });
        this.changePasswordMenuItem = page.getByRole('menuitem', { name: /Change Password/i });
    }

    async openAccountMenu() {
        await this.avatarButton.click();
    }

    async logout() {
        await this.openAccountMenu();
        await this.logoutMenuItem.click();
    }

    async openChangePassword() {
        await this.openAccountMenu();
        await this.changePasswordMenuItem.click();
    }

    getAvatarButton() { return this.avatarButton; }
    getLogoutMenuItem() { return this.logoutMenuItem; }
    getChangePasswordMenuItem() { return this.changePasswordMenuItem; }
}
