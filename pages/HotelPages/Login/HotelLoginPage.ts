import { Page, Locator } from '@playwright/test';

/**
 * Page Object for /login — the Hotel suite's own username + password + property code sign-in
 * (distinct from the Back Office's email+password LoginPage; these are separate account systems).
 * On success, lands on /dashboard.
 */
export class HotelLoginPage {
    private page: Page;

    private usernameInput: Locator;
    private passwordInput: Locator;
    private propertyCodeInput: Locator;
    private signInButton: Locator;
    private forgotPasswordLink: Locator;
    private passwordToggle: Locator;
    private pageHeading: Locator;
    private pageSubtext: Locator;
    private logo: Locator;
    private usernameLabel: Locator;
    private passwordLabel: Locator;
    private propertyCodeLabel: Locator;
    private termsText: Locator;
    private toast: Locator;
    private usernameRequiredError: Locator;
    private passwordMinLengthError: Locator;
    private propertyCodeRequiredError: Locator;

    constructor(page: Page) {
        this.page = page;

        this.usernameInput = page.locator('input[name="username"]').first();
        this.passwordInput = page.locator('input[name="password"]').first();
        this.propertyCodeInput = page.locator('input[name="hotelCode"]').first();
        this.signInButton = page.getByRole('button', { name: /^Sign In$/i });
        this.forgotPasswordLink = page.getByRole('link', { name: /Forgot Password\?/i });
        // The show/hide-password eye icon, targeted as "the icon sitting next to the password input".
        this.passwordToggle = page.locator('input[name="password"] ~ div span.material-symbols-outlined').first();
        this.pageHeading = page.getByRole('heading', { name: /Let's Get You Sign In/i });
        this.pageSubtext = page.getByText(/Please provide your sign in details to continue/i);
        this.logo = page.getByAltText(/Apycue Logo/i);
        this.usernameLabel = page.locator('label:has-text("Username")').first();
        this.passwordLabel = page.locator('label:has-text("Password")').first();
        this.propertyCodeLabel = page.locator('label:has-text("Property Code")').first();
        this.termsText = page.getByText(/By clicking Sign In, you agree to our Terms of Service and Privacy Policy/i);
        this.toast = page.locator('[data-sonner-toast], [role="alert"], [aria-live="polite"], [aria-live="assertive"]').first();
        this.usernameRequiredError = page.getByText(/Username is required/i);
        this.passwordMinLengthError = page.getByText(/Password must be at least 6 characters/i);
        this.propertyCodeRequiredError = page.getByText(/Property code is required/i);
    }

    /** Open the Hotel Login page with retry to handle transient network resets. */
    async goto() {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                await this.page.goto('/login', { waitUntil: 'domcontentloaded' });
                await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => { });
                return;
            } catch (error) {
                if (attempt === 3) {
                    throw error;
                }
                await this.page.waitForTimeout(1500 * attempt);
            }
        }
    }

    async fillUsername(username: string) {
        await this.usernameInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.usernameInput.fill(username);
    }

    async fillPassword(password: string) {
        await this.passwordInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.passwordInput.fill(password);
    }

    async fillPropertyCode(propertyCode: string) {
        await this.propertyCodeInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.propertyCodeInput.fill(propertyCode);
    }

    async clickSignIn() {
        await this.signInButton.click();
    }

    /** Complete login in one method for reusable setup. */
    async login(username: string, password: string, propertyCode: string) {
        await this.fillUsername(username);
        await this.fillPassword(password);
        await this.fillPropertyCode(propertyCode);
        await this.clickSignIn();
    }

    /** Click the eye icon to show/hide the password. */
    async togglePasswordVisibility() {
        await this.passwordToggle.click();
    }

    async clickForgotPassword() {
        await this.forgotPasswordLink.click();
    }

    getUsernameInput() { return this.usernameInput; }
    getPasswordInput() { return this.passwordInput; }
    getPropertyCodeInput() { return this.propertyCodeInput; }
    getSignInButton() { return this.signInButton; }
    getForgotPasswordLink() { return this.forgotPasswordLink; }
    getPasswordToggle() { return this.passwordToggle; }
    getPageHeading() { return this.pageHeading; }
    getPageSubtext() { return this.pageSubtext; }
    getLogo() { return this.logo; }
    getUsernameLabel() { return this.usernameLabel; }
    getPasswordLabel() { return this.passwordLabel; }
    getPropertyCodeLabel() { return this.propertyCodeLabel; }
    getTermsText() { return this.termsText; }
    getToast() { return this.toast; }
    getUsernameRequiredError() { return this.usernameRequiredError; }
    getPasswordMinLengthError() { return this.passwordMinLengthError; }
    getPropertyCodeRequiredError() { return this.propertyCodeRequiredError; }
}
