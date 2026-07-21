import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Login page interactions and locators.
 */
export class LoginPage {
    private page: Page;

    private emailInput: Locator;
    private passwordInput: Locator;
    private signInButton: Locator;
    private passwordToggle: Locator;
    private pageHeading: Locator;
    private pageSubtext: Locator;
    private logo: Locator;
    private emailLabel: Locator;
    private passwordLabel: Locator;
    private emailIcon: Locator;
    private lockIcon: Locator;
    private visibilityIcon: Locator;
    private loginCard: Locator;
    private pageGradient: Locator;

    constructor(page: Page) {
        this.page = page;

        this.emailInput = page.locator('#email, input[type="email"], input[name="email"]').first();
        this.passwordInput = page.locator('#password, input[type="password"], input[name="password"]').first();
        this.signInButton = page.getByRole('button', { name: /Sign In/i });
        this.pageHeading = page.getByRole('heading', { name: /Backoffice Login/i });
        this.passwordToggle = page.locator('#password ~ div span.material-symbols-outlined');
        this.pageSubtext = page.getByText(/Sign in to access your account/i);
        this.logo = page.getByAltText(/Apycue Logo/i);
        this.emailLabel = page.locator('label[for="email"], label:has-text("Email")').first();
        this.passwordLabel = page.locator('label[for="password"], label:has-text("Password")').first();
        this.emailIcon = page.locator('span.material-symbols-outlined', { hasText: /^mail$/i }).first();
        this.lockIcon = page.locator('span.material-symbols-outlined', { hasText: /^lock$/i }).first();
        this.visibilityIcon = page.locator('span.material-symbols-outlined', { hasText: /^visibility$/i }).first();
        this.loginCard = page.locator('div.rounded-lg.border.bg-card.text-card-foreground.shadow-sm.p-6').first();
        this.pageGradient = page.locator('div.min-h-screen.w-full.bg-gradient-primary').first();
    }

    /** Open login page with retry to handle transient network resets. */
    async goto() {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                await this.page.goto('/backoffice/login', { waitUntil: 'domcontentloaded' });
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

    /** Type an email into the email input box. */
    async fillEmail(email: string) {
        if (/\/backoffice\/login-choice/.test(this.page.url())) {
            return;
        }

        await this.emailInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.emailInput.fill(email);
    }

    /** Type a password into the password input box. */
    async fillPassword(password: string) {
        if (/\/backoffice\/login-choice/.test(this.page.url())) {
            return;
        }

        await this.passwordInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.passwordInput.fill(password);
    }

    /** Click the Sign In button. */
    async clickSignIn() {
        if (/\/backoffice\/login-choice/.test(this.page.url())) {
            return;
        }
        await this.signInButton.click();
    }

    /** Complete login in one method for reusable setup. */
    async login(email: string, password: string) {
        await this.fillEmail(email);
        await this.fillPassword(password);
        await this.clickSignIn();
    }

    /** Click the eye icon to show/hide the password. */
    async togglePasswordVisibility() {
        await this.passwordToggle.click();
    }

    getEmailInput() { return this.emailInput; }
    getPasswordInput() { return this.passwordInput; }
    getSignInButton() { return this.signInButton; }
    getPageHeading() { return this.pageHeading; }
    getPageSubtext() { return this.pageSubtext; }
    getLogo() { return this.logo; }
    getEmailLabel() { return this.emailLabel; }
    getPasswordLabel() { return this.passwordLabel; }
    getEmailIcon() { return this.emailIcon; }
    getLockIcon() { return this.lockIcon; }
    getVisibilityIcon() { return this.visibilityIcon; }
    getLoginCard() { return this.loginCard; }
    getPageGradient() { return this.pageGradient; }
}
