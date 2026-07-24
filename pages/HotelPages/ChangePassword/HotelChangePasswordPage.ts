import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the authenticated "Change Password" flow
 * (dashboard account menu -> /dashboard/change-password).
 *
 * This reuses the exact same OTP-based mechanism as the public Forgot Password
 * flow (username + property code -> masked email confirmation -> OTP -> Set New
 * Password), just gated behind an existing session instead of being reachable
 * from the login page. See HotelForgotPasswordPage for the sibling flow.
 */
export class HotelChangePasswordPage {
    private page: Page;

    private usernameInput: Locator;
    private propertyCodeInput: Locator;
    private verifyButton: Locator;
    private pageHeading: Locator;
    private pageSubtext: Locator;
    private backToDashboardButton: Locator;
    private usernameRequiredError: Locator;
    private propertyCodeRequiredError: Locator;
    private toast: Locator;

    private emailConfirmInput: Locator;
    private verifyContinueButton: Locator;
    private maskedEmailText: Locator;

    private otpInput: Locator;
    private verifyCodeButton: Locator;
    private resendOtpText: Locator;
    private otpErrorText: Locator;

    private newPasswordInput: Locator;
    private confirmPasswordInput: Locator;
    private updatePasswordButton: Locator;
    private passwordMismatchError: Locator;
    private passwordChangedSuccessHeading: Locator;
    private goToDashboardButton: Locator;
    private lengthRequirement: Locator;
    private numberRequirement: Locator;
    private lowercaseRequirement: Locator;
    private uppercaseRequirement: Locator;
    private newPasswordToggle: Locator;
    private confirmPasswordToggle: Locator;

    constructor(page: Page) {
        this.page = page;

        this.usernameInput = page.locator('input[name="username"]').first();
        this.propertyCodeInput = page.locator('input[name="hotelCode"]').first();
        this.verifyButton = page.getByRole('button', { name: /^Verify$/i });
        this.pageHeading = page.getByRole('heading', { name: /^Change Password$/i });
        this.pageSubtext = page.getByText(/Enter your username and property code to change your password/i);
        this.backToDashboardButton = page.getByRole('button', { name: /Back to Dashboard/i });
        this.usernameRequiredError = page.getByText(/Username is required/i);
        this.propertyCodeRequiredError = page.getByText(/Property code is required/i);
        this.toast = page.locator('[data-sonner-toast], [role="alert"], [aria-live="polite"], [aria-live="assertive"]').first();

        this.emailConfirmInput = page.locator('input[name="email"], input[type="email"]').first();
        this.verifyContinueButton = page.getByRole('button', { name: /Verify.*Continue/i });
        this.maskedEmailText = page.getByText(/We've found an email address/i);

        this.otpInput = page.locator('input').first();
        this.verifyCodeButton = page.getByRole('button', { name: /Verify Code/i });
        this.resendOtpText = page.getByText(/Resend OTP in/i);
        this.otpErrorText = page.getByText(/Invalid or expired OTP/i).first();

        this.newPasswordInput = page.locator('input[name="newPassword"]');
        this.confirmPasswordInput = page.locator('input[name="confirmPassword"]');
        this.updatePasswordButton = page.getByRole('button', { name: /Update Password/i });
        this.passwordMismatchError = page.getByText(/Passwords don't match/i).first();
        this.passwordChangedSuccessHeading = page.getByRole('heading', { name: /Password Changed Successful/i });
        this.goToDashboardButton = page.getByRole('button', { name: /Go to Dashboard/i });
        this.lengthRequirement = page.getByText(/At least 8 characters/i);
        this.numberRequirement = page.getByText(/At least 1 number/i);
        this.lowercaseRequirement = page.getByText(/At least 1 lowercase letter/i);
        this.uppercaseRequirement = page.getByText(/At least 1 uppercase letter/i);
        // Same DOM pattern as HotelForgotPasswordPage: each requirement's full text is
        // "<icon glyph> <requirement text> - Requirement met|not met" — read from text, not class.
        this.newPasswordToggle = page.locator('input[name="newPassword"] ~ div span.material-symbols-outlined, input[name="newPassword"] ~ span.material-symbols-outlined').first();
        this.confirmPasswordToggle = page.locator('input[name="confirmPassword"] ~ div span.material-symbols-outlined, input[name="confirmPassword"] ~ span.material-symbols-outlined').first();
    }

    /** Reads whether a requirement checklist item (e.g. getLengthRequirement()) is currently met. */
    async isRequirementMet(requirement: Locator): Promise<boolean> {
        const text = await requirement.innerText();
        return /Requirement met/i.test(text);
    }

    async goto() {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                await this.page.goto('/dashboard/change-password', { waitUntil: 'domcontentloaded' });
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

    async fillPropertyCode(propertyCode: string) {
        await this.propertyCodeInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.propertyCodeInput.fill(propertyCode);
    }

    async clickVerify() {
        await this.verifyButton.click();
    }

    async submit(username: string, propertyCode: string) {
        await this.fillUsername(username);
        await this.fillPropertyCode(propertyCode);
        await this.clickVerify();
    }

    async clickBackToDashboard() {
        await this.backToDashboardButton.click();
    }

    async fillEmailConfirmation(email: string) {
        await this.emailConfirmInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.emailConfirmInput.fill(email);
    }

    async clickVerifyAndContinue() {
        await this.verifyContinueButton.click();
    }

    /** Fill the OTP field — visually boxed but actually a single text input, same as Forgot Password. */
    async fillOtp(otp: string) {
        await this.otpInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.otpInput.click();
        await this.otpInput.fill('');
        await this.otpInput.pressSequentially(otp, { delay: 50 });
    }

    async clickVerifyCode() {
        await this.verifyCodeButton.click();
    }

    async submitOtp(otp: string) {
        await this.fillOtp(otp);
        await this.clickVerifyCode();
    }

    async fillNewPassword(password: string) {
        await this.newPasswordInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.newPasswordInput.fill(password);
    }

    async fillConfirmPassword(password: string) {
        await this.confirmPasswordInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.confirmPasswordInput.fill(password);
    }

    async clickUpdatePassword() {
        await this.updatePasswordButton.click();
    }

    async setNewPassword(newPassword: string, confirmPassword: string) {
        await this.fillNewPassword(newPassword);
        await this.fillConfirmPassword(confirmPassword);
        await this.clickUpdatePassword();
    }

    async clickGoToDashboard() {
        await this.goToDashboardButton.click();
    }

    getUsernameInput() { return this.usernameInput; }
    getPropertyCodeInput() { return this.propertyCodeInput; }
    getVerifyButton() { return this.verifyButton; }
    getPageHeading() { return this.pageHeading; }
    getPageSubtext() { return this.pageSubtext; }
    getBackToDashboardButton() { return this.backToDashboardButton; }
    getUsernameRequiredError() { return this.usernameRequiredError; }
    getPropertyCodeRequiredError() { return this.propertyCodeRequiredError; }
    getToast() { return this.toast; }

    getEmailConfirmInput() { return this.emailConfirmInput; }
    getVerifyContinueButton() { return this.verifyContinueButton; }
    getMaskedEmailText() { return this.maskedEmailText; }

    getOtpInput() { return this.otpInput; }
    getVerifyCodeButton() { return this.verifyCodeButton; }
    getResendOtpText() { return this.resendOtpText; }
    getOtpErrorText() { return this.otpErrorText; }

    getNewPasswordInput() { return this.newPasswordInput; }
    getConfirmPasswordInput() { return this.confirmPasswordInput; }
    getUpdatePasswordButton() { return this.updatePasswordButton; }
    getPasswordMismatchError() { return this.passwordMismatchError; }
    getPasswordChangedSuccessHeading() { return this.passwordChangedSuccessHeading; }
    getGoToDashboardButton() { return this.goToDashboardButton; }
    getLengthRequirement() { return this.lengthRequirement; }
    getNumberRequirement() { return this.numberRequirement; }
    getLowercaseRequirement() { return this.lowercaseRequirement; }
    getUppercaseRequirement() { return this.uppercaseRequirement; }
    getNewPasswordToggle() { return this.newPasswordToggle; }
    getConfirmPasswordToggle() { return this.confirmPasswordToggle; }
}
