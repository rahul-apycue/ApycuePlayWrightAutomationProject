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
    private websiteMenuButton: Locator;
    private websiteStudioSubmenuLink: Locator;
    private websiteBuilderSubmenuLink: Locator;
    private blogSubmenuLink: Locator;

    constructor(page: Page) {
        this.page = page;

        this.avatarButton = page.locator('button[aria-haspopup="menu"]').filter({ hasText: 'AU' });
        this.logoutMenuItem = page.getByRole('menuitem', { name: /Logout/i });
        this.changePasswordMenuItem = page.getByRole('menuitem', { name: /Change Password/i });
        // The sidebar "Website" item is a collapsible group (button, not a link) that expands
        // to reveal Website Studio / Website Builder / Blog sub-links.
        this.websiteMenuButton = page.locator('button[data-sidebar="menu-button"]').filter({ hasText: 'Website' });
        this.websiteStudioSubmenuLink = page.getByRole('link', { name: /^Website Studio$/i });
        this.websiteBuilderSubmenuLink = page.getByRole('link', { name: /^Website Builder$/i });
        this.blogSubmenuLink = page.getByRole('link', { name: /^Blog$/i });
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

    async openWebsiteStudio() {
        await this.websiteMenuButton.click();
        await this.websiteStudioSubmenuLink.click();
    }

    async openWebsiteBuilder() {
        await this.websiteMenuButton.click();
        await this.websiteBuilderSubmenuLink.click();
    }

    async openBlog() {
        await this.websiteMenuButton.click();
        await this.blogSubmenuLink.click();
    }

    getAvatarButton() { return this.avatarButton; }
    getLogoutMenuItem() { return this.logoutMenuItem; }
    getChangePasswordMenuItem() { return this.changePasswordMenuItem; }
    getWebsiteMenuButton() { return this.websiteMenuButton; }
    getWebsiteStudioSubmenuLink() { return this.websiteStudioSubmenuLink; }
    getWebsiteBuilderSubmenuLink() { return this.websiteBuilderSubmenuLink; }
    getBlogSubmenuLink() { return this.blogSubmenuLink; }
}
