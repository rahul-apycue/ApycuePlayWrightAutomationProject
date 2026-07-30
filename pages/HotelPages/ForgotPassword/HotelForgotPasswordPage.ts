import { Page, Locator } from '@playwright/test';

/**
 * Page Object for /forgot-password — the public (unauthenticated) OTP-based reset flow:
 * (1) username + property code -> Verify, (2) confirm the masked email -> Verify & Continue
 * (sends a real OTP email), (3) enter the 6-digit OTP -> Verify Code, (4) Set New Password.
 * There is no "reset link" anywhere in this app — see HotelChangePasswordPage for the
 * authenticated sibling flow that reuses this exact same mechanism.
 */
export class HotelForgotPasswordPage {
    private page: Page;

    private usernameInput: Locator;
    private propertyCodeInput: Locator;
    private verifyButton: Locator;
    private pageHeading: Locator;
    private pageSubtext: Locator;
    private logo: Locator;
    private usernameLabel: Locator;
    private propertyCodeLabel: Locator;
    private toast: Locator;
    private usernameRequiredError: Locator;
    private propertyCodeRequiredError: Locator;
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
    private passwordResetSuccessHeading: Locator;
    private goToSignInButton: Locator;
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
        this.pageHeading = page.getByRole('heading', { name: /Forgot Password\?/i });
        this.pageSubtext = page.getByText(/Enter your username and property code to reset your password/i);
        this.logo = page.getByAltText(/Apycue Logo/i);
        this.usernameLabel = page.locator('label:has-text("Username")').first();
        this.propertyCodeLabel = page.locator('label:has-text("Property Code")').first();
        this.toast = page.locator('[data-sonner-toast], [role="alert"], [aria-live="polite"], [aria-live="assertive"]').first();
        this.usernameRequiredError = page.getByText(/Username is required/i);
        this.propertyCodeRequiredError = page.getByText(/Property code is required/i);
        this.emailConfirmInput = page.locator('input[name="email"], input[type="email"]').first();
        this.verifyContinueButton = page.getByRole('button', { name: /Verify.*Continue/i });
        this.maskedEmailText = page.getByText(/We've found an email address/i);

        // OTP verification step
        this.otpInput = page.locator('input').first();
        this.verifyCodeButton = page.getByRole('button', { name: /Verify Code/i });
        this.resendOtpText = page.getByText(/Resend OTP in/i);
        this.otpErrorText = page.getByText(/Invalid or expired OTP/i).first();

        // Set New Password step
        this.newPasswordInput = page.locator('input[name="newPassword"]');
        this.confirmPasswordInput = page.locator('input[name="confirmPassword"]');
        this.updatePasswordButton = page.getByRole('button', { name: /Update Password/i });
        this.passwordMismatchError = page.getByText(/Passwords don't match/i).first();
        this.passwordResetSuccessHeading = page.getByRole('heading', { name: /Password Reset Successful/i });
        this.goToSignInButton = page.getByRole('button', { name: /Go to Sign In/i });
        this.lengthRequirement = page.getByText(/At least 8 characters/i);
        this.numberRequirement = page.getByText(/At least 1 number/i);
        this.lowercaseRequirement = page.getByText(/At least 1 lowercase letter/i);
        this.uppercaseRequirement = page.getByText(/At least 1 uppercase letter/i);
        // Confirmed live 2026-07-24: each requirement is one element whose full text is
        // "<icon glyph> <requirement text> - Requirement met|not met" — no distinguishing
        // CSS class, so "met" vs "not met" is read from the trailing text, not styling.
        this.newPasswordToggle = page.locator('input[name="newPassword"] ~ div span.material-symbols-outlined, input[name="newPassword"] ~ span.material-symbols-outlined').first();
        this.confirmPasswordToggle = page.locator('input[name="confirmPassword"] ~ div span.material-symbols-outlined, input[name="confirmPassword"] ~ span.material-symbols-outlined').first();
    }

    /** Reads whether a requirement checklist item (e.g. getLengthRequirement()) is currently met. */
    async isRequirementMet(requirement: Locator): Promise<boolean> {
        const text = await requirement.innerText();
        return /Requirement met/i.test(text);
    }

    /** Open the Forgot Password page with retry to handle transient network resets. */
    async goto() {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                await this.page.goto('/forgot-password', { waitUntil: 'domcontentloaded' });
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

    /** Complete the forgot-password submission in one method for reusable setup. */
    async submit(username: string, propertyCode: string) {
        await this.fillUsername(username);
        await this.fillPropertyCode(propertyCode);
        await this.clickVerify();
    }

    async fillEmailConfirmation(email: string) {
        await this.emailConfirmInput.waitFor({ state: 'visible', timeout: 20000 });
        await this.emailConfirmInput.fill(email);
    }

    async clickVerifyAndContinue() {
        await this.verifyContinueButton.click();
    }

    /**
     * Fill the OTP field. The visually-boxed "Enter Code" UI is actually a single text
     * input, but it appears to drive per-digit box rendering off real keystroke events —
     * a one-shot .fill() can visually misalign digits, so type it character by character
     * and clear first in case a previous attempt left a stale value.
     */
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

    /** Complete the Set New Password step in one call. */
    async setNewPassword(newPassword: string, confirmPassword: string) {
        await this.fillNewPassword(newPassword);
        await this.fillConfirmPassword(confirmPassword);
        await this.clickUpdatePassword();
    }

    async clickGoToSignIn() {
        await this.goToSignInButton.click();
    }

    getUsernameInput() { return this.usernameInput; }
    getPropertyCodeInput() { return this.propertyCodeInput; }
    getVerifyButton() { return this.verifyButton; }
    getPageHeading() { return this.pageHeading; }
    getPageSubtext() { return this.pageSubtext; }
    getLogo() { return this.logo; }
    getUsernameLabel() { return this.usernameLabel; }
    getPropertyCodeLabel() { return this.propertyCodeLabel; }
    getToast() { return this.toast; }
    getUsernameRequiredError() { return this.usernameRequiredError; }
    getPropertyCodeRequiredError() { return this.propertyCodeRequiredError; }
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
    getPasswordResetSuccessHeading() { return this.passwordResetSuccessHeading; }
    getGoToSignInButton() { return this.goToSignInButton; }
    getLengthRequirement() { return this.lengthRequirement; }
    getNumberRequirement() { return this.numberRequirement; }
    getLowercaseRequirement() { return this.lowercaseRequirement; }
    getUppercaseRequirement() { return this.uppercaseRequirement; }
    getNewPasswordToggle() { return this.newPasswordToggle; }
    getConfirmPasswordToggle() { return this.confirmPasswordToggle; }
}
