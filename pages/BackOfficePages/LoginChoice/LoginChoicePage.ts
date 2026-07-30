import { Page, Locator } from '@playwright/test';

/**
 * Page Object for /backoffice/login-choice — the fork every successful LoginPage sign-in lands
 * on. From here the same authenticated session can go into the Back Office dashboard OR the
 * Hotel Login search (see CreateHotelPage's hotelSearch section) — this page just represents
 * that fork, not either destination.
 */
export class LoginChoicePage {

    private page: Page;

    private pageHeading: Locator;
    private pageSubtext: Locator;
    private hotelLoginButton: Locator;
    private backOfficeButton: Locator;
    private logoutButton: Locator;
    private successToast: Locator;
    private welcomeMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByText('Select Login Type');
        this.pageSubtext = page.getByText('Choose where you want to login');
        this.hotelLoginButton = page.getByRole('button', { name: 'Hotel Login' });
        this.backOfficeButton = page.getByRole('button', { name: 'Back Office Login' });
        this.logoutButton = page.getByRole('button', { name: 'Logout' });
        this.successToast = page.getByText('Login Successful');
        this.welcomeMessage = page.getByText('Welcome back!');
    }

    /** Navigates directly to login-choice — only valid with an existing session, otherwise the app redirects to login. */
    async goto() {
        await this.page.goto('/backoffice/login-choice');
    }

    /** Takes the Hotel Login fork — lands on the hotel search page. */
    async clickHotelLogin() {
        await this.hotelLoginButton.click();
    }

    /** Takes the Back Office fork — lands on the admin dashboard. */
    async clickBackOfficeLogin() {
        await this.backOfficeButton.click();
    }

    /** Ends the session from this screen — lands back on LoginPage. */
    async clickLogout() {
        await this.logoutButton.click();
    }

    getPage() {
        return this.page;
    }

    getPageHeading() {
        return this.pageHeading;
    }

    getPageSubtext() {
        return this.pageSubtext;
    }

    getHotelLoginButton() {
        return this.hotelLoginButton;
    }

    getBackOfficeButton() {
        return this.backOfficeButton;
    }

    getLogoutButton() {
        return this.logoutButton;
    }

    getSuccessToast() {
        return this.successToast;
    }

    getWelcomeMessage() {
        return this.welcomeMessage;
    }
}

