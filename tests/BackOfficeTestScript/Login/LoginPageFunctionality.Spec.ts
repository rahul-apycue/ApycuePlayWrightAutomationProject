import { test, expect } from '../shared/fixtures';
import { CREDENTIALS } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { email: TEST_EMAIL, password: TEST_PASSWORD } = CREDENTIALS.admin;

test.describe('Login Page', () => {

test.beforeEach(async ({ loginPage }) => {
    await step('Navigate to Login page', async () => {
        await loginPage.goto();
    });
});

test.describe('Functional Tests', () => {

    // ========== TC_NO_0005 =====================
    // TC_NO_0005 = Verify that the user is able to type text in the email and password fields
    // Priority   = Medium
    // =========================================
    test('TC_NO_0005: Verify that the user is able to type text in the email and password fields', async ({ loginPage }) => {
        await step('Type "test@example.com" in email field', async () => {
            await loginPage.fillEmail('test@example.com');
        });
        await step('Verify typed email is displayed in the field', async () => {
            await expect(loginPage.getEmailInput()).toHaveValue('test@example.com');
        });
        await step('Type "TestPassword123" in password field', async () => {
            await loginPage.fillPassword('TestPassword123');
        });
        await step('Verify typed password is stored in the field', async () => {
            await expect(loginPage.getPasswordInput()).toHaveValue('TestPassword123');
        });
    });

    // ========== TC_NO_0006 =====================
    // TC_NO_0006 = Verify that the password field is masked and characters appear as dots
    // Priority   = Medium
    // =========================================
    test('TC_NO_0006: Verify that the password field is masked and characters appear as dots', async ({ loginPage }) => {
        await step('Verify password input type is "password"', async () => {
            await expect(loginPage.getPasswordInput()).toHaveAttribute('type', 'password');
        });
    });

    // ========== TC_NO_0007 =====================
    // TC_NO_0007 = Verify that clicking the eye icon toggles password between hidden and visible
    // Priority   = Medium
    // =========================================
    test('TC_NO_0007: Verify that clicking the eye icon toggles password between hidden and visible', async ({ loginPage }) => {
        await step('Type password in the password field', async () => {
            await loginPage.fillPassword('MySecret');
        });
        await step('Verify password is hidden by default', async () => {
            await expect(loginPage.getPasswordInput()).toHaveAttribute('type', 'password');
        });
        await step('Click the eye icon to show password', async () => {
            await loginPage.togglePasswordVisibility();
        });
        await step('Verify password is now visible as plain text', async () => {
            await expect(loginPage.getPasswordInput()).toHaveAttribute('type', 'text');
        });
        await step('Click the eye icon again to hide password', async () => {
            await loginPage.togglePasswordVisibility();
        });
        await step('Verify password is hidden again', async () => {
            await expect(loginPage.getPasswordInput()).toHaveAttribute('type', 'password');
        });
    });

    // ========== TC_NO_0008 =====================
    // TC_NO_0008 = Verify that user is redirected to login-choice page after valid login
    // Priority   = Medium
    // =========================================
    test('TC_NO_0008: Verify that user is redirected to login-choice page after valid login', async ({ loginPage, page }) => {
        await step('Enter valid email', async () => {
            await loginPage.fillEmail(TEST_EMAIL);
        });
        await step('Enter valid password', async () => {
            await loginPage.fillPassword(TEST_PASSWORD);
        });
        await step('Click Sign In', async () => {
            await loginPage.clickSignIn();
        });
        await step('Verify URL changes to /backoffice/login-choice', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0009 =====================
    // TC_NO_0009 = Verify that login fails when valid email and incorrect password are entered
    // Priority   = Medium
    // =========================================
    test('TC_NO_0009: Verify that login fails when valid email and incorrect password are entered', async ({ loginPage, page }) => {
        await step('Enter valid email', async () => {
            await loginPage.fillEmail(TEST_EMAIL);
        });
        await step('Enter incorrect password', async () => {
            await loginPage.fillPassword('WrongPassword@123');
        });
        await step('Click Sign In', async () => {
            await loginPage.clickSignIn();
        });
        await step('Verify user remains on login page', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0010 =====================
    // TC_NO_0010 = Verify that login fails when an unregistered email is entered
    // Priority   = Medium
    // =========================================
    test('TC_NO_0010: Verify that login fails when an unregistered email is entered', async ({ loginPage, page }) => {
        await step('Enter unregistered email', async () => {
            await loginPage.fillEmail('fakeemail@invalid.com');
        });
        await step('Enter valid password', async () => {
            await loginPage.fillPassword(TEST_PASSWORD);
        });
        await step('Click Sign In', async () => {
            await loginPage.clickSignIn();
        });
        await step('Verify user remains on login page', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0011 =====================
    // TC_NO_0011 = Verify that the password field is case-sensitive and rejects wrong case
    // Priority   = Medium
    // =========================================
    test('TC_NO_0011: Verify that the password field is case-sensitive and rejects wrong case', async ({ loginPage, page }) => {
        await step('Enter valid email', async () => {
            await loginPage.fillEmail(TEST_EMAIL);
        });
        await step('Enter password in uppercase', async () => {
            await loginPage.fillPassword(TEST_PASSWORD.toUpperCase());
        });
        await step('Click Sign In', async () => {
            await loginPage.clickSignIn();
        });
        await step('Verify login fails due to case mismatch', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0012 =====================
    // TC_NO_0012 = Verify that login fails when both email and password are invalid
    // Priority   = Medium
    // =========================================
    test('TC_NO_0012: Verify that login fails when both email and password are invalid', async ({ loginPage, page }) => {
        await step('Enter invalid email', async () => {
            await loginPage.fillEmail('wrong@email.com');
        });
        await step('Enter invalid password', async () => {
            await loginPage.fillPassword('WrongPassword123');
        });
        await step('Click Sign In', async () => {
            await loginPage.clickSignIn();
        });
        await step('Verify user remains on login page', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0013 =====================
    // TC_NO_0013 = Verify that login is blocked when mandatory fields are left empty
    // Priority   = Medium
    // =========================================
    test('TC_NO_0013: Verify that login is blocked when mandatory fields are left empty', async ({ loginPage, page }) => {
        await step('Click Sign In with both fields empty', async () => {
            await loginPage.clickSignIn();
        });
        await step('Verify user remains on login page â€” both fields empty', async () => {
            await expect(page).toHaveURL(/\/login/);
        });

        await step('Reload login page for next scenario', async () => {
            await loginPage.goto();
        });

        await step('Enter valid email only', async () => {
            await loginPage.fillEmail(TEST_EMAIL);
        });
        await step('Click Sign In without entering password', async () => {
            await loginPage.clickSignIn();
        });
        await step('Verify user remains on login page â€” password empty', async () => {
            await expect(page).toHaveURL(/\/login/);
        });

        await step('Reload login page for next scenario', async () => {
            await loginPage.goto();
        });

        await step('Enter valid password only', async () => {
            await loginPage.fillPassword(TEST_PASSWORD);
        });
        await step('Click Sign In without entering email', async () => {
            await loginPage.clickSignIn();
        });
        await step('Verify user remains on login page â€” email empty', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0014 =====================
    // TC_NO_0014 = Verify that login is blocked when email format is invalid
    // Priority   = Medium
    // =========================================
    test('TC_NO_0014: Verify that login is blocked when email format is invalid', async ({ loginPage, page }) => {
        const invalidEmails = [
            { value: 'notanemail', reason: 'no @ symbol' },
            { value: 'test@', reason: 'missing domain' },
            { value: '@domain.com', reason: 'missing username' },
            { value: 'test@domain', reason: 'missing TLD' },
        ];

        for (const email of invalidEmails) {
            await step(`Enter invalid email: "${email.value}" (${email.reason})`, async () => {
                await loginPage.goto();
                await loginPage.fillEmail(email.value);
                await loginPage.fillPassword(TEST_PASSWORD);
                await loginPage.clickSignIn();
            });
            await step(`Verify user remains on login page for "${email.value}"`, async () => {
                await expect(page).toHaveURL(/\/login/);
            });
        }
    });

    // ========== TC_NO_0222 =====================
    // TC_NO_0222 = Verify trimming behavior for leading and trailing spaces in Email field
    // Priority   = Medium
    // =========================================
    test('TC_NO_0222: Verify trimming behavior for leading and trailing spaces in Email field', async ({ loginPage, page }) => {
        await step('Enter valid email with leading/trailing spaces and valid password', async () => {
            await loginPage.fillEmail(`  ${TEST_EMAIL}  `);
            await loginPage.fillPassword(TEST_PASSWORD);
            await loginPage.clickSignIn();
        });
        await step('Verify login succeeds with spaced email input', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0223 =====================
    // TC_NO_0223 = Verify password field does not trim intentional spaces automatically
    // Priority   = Medium
    // =========================================
    test('TC_NO_0223: Verify password field does not trim intentional spaces automatically', async ({ loginPage }) => {
        await step('Enter password with intentional leading/trailing spaces', async () => {
            await loginPage.fillPassword(`  ${TEST_PASSWORD}  `);
        });
        await step('Verify password input retains spaces exactly as entered', async () => {
            await expect(loginPage.getPasswordInput()).toHaveValue(`  ${TEST_PASSWORD}  `);
        });
    });

    // ========== TC_NO_0224 =====================
    // TC_NO_0224 = Verify login form submission using Enter key
    // Priority   = Medium
    // =========================================
    test('TC_NO_0224: Verify login form submission using Enter key', async ({ loginPage, page }) => {
        await step('Enter valid credentials', async () => {
            await loginPage.fillEmail(TEST_EMAIL);
            await loginPage.fillPassword(TEST_PASSWORD);
        });
        await step('Press Enter on password field', async () => {
            await loginPage.getPasswordInput().press('Enter');
        });
        await step('Verify user is redirected to login-choice page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0225 =====================
    // TC_NO_0225 = Verify tab order and focus indicator across interactive elements
    // Priority   = Medium
    // =========================================
    test('TC_NO_0225: Verify tab order and focus indicator across interactive elements', async ({ loginPage, page }) => {
        await step('Verify tab progression is Email -> Password -> Sign In', async () => {
            await loginPage.getEmailInput().click();
            await expect(loginPage.getEmailInput()).toBeFocused();
            await page.keyboard.press('Tab');
            await expect(loginPage.getPasswordInput()).toBeFocused();
            await page.keyboard.press('Tab');
            await expect(loginPage.getSignInButton()).toBeFocused();
        });
        await step('Verify focused Sign In button has visible focus style', async () => {
            const focusShadow = await loginPage.getSignInButton().evaluate(el => getComputedStyle(el).boxShadow);
            expect(focusShadow).not.toBe('none');
        });
    });
});

});

