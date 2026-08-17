import { test, expect } from '../shared/fixtures';
import { Page } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { CREDENTIALS } from '../shared/test-data';
import { step } from '../../shared/step-logger';

async function detectLoginValidationMessage(page: Page, timeoutMs = 12000): Promise<boolean> {
    const started = Date.now();
    const pattern = /(deactivated|inactive|disabled|not active|invalid credentials|access denied|unauthorized|blocked|cannot login|login failed|authentication failed|invalid email or password|unable to sign in)/i;

    while (Date.now() - started < timeoutMs) {
        const alertVisible = await page.locator('[data-sonner-toast], [role="alert"], [aria-live="polite"], [aria-live="assertive"]').first().isVisible().catch(() => false);
        if (alertVisible) {
            const alertText = await page.locator('[data-sonner-toast], [role="alert"], [aria-live="polite"], [aria-live="assertive"]').first().textContent().catch(() => '');
            if (pattern.test(alertText ?? '')) {
                return true;
            }
        }

        const bodyText = await page.locator('body').innerText().catch(() => '');
        if (pattern.test(bodyText)) {
            return true;
        }

        // eslint-disable-next-line playwright/no-wait-for-timeout -- poll interval inside a bounded retry loop, not a hedge
        await page.waitForTimeout(250);
    }

    return false;
}

test.describe('User Management Page', () => {

test.describe('User Management - Security Tests', () => {

    // ========== TC_NO_0163 =====================
    // TC_NO_0163 = Verify restricted user cannot access User Management via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0163: Verify restricted user cannot access User Management via direct URL', async ({ restrictedPage }) => {
        await step('Try to navigate to /backoffice/users directly', async () => {
            await restrictedPage.goto('/backoffice/users');
        });
        await step('Verify access is denied or redirected', async () => {
            await expect(restrictedPage).not.toHaveURL(/\/backoffice\/users$/);
        });
    });

    // ========== TC_NO_0164 =====================
    // TC_NO_0164 = Verify unauthenticated user cannot access User Management via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0164: Verify unauthenticated user cannot access User Management via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await step('Navigate directly to /backoffice/users without login', async () => {
            await newPage.goto('/backoffice/users');
        });
        await step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/users/);
        });

        await context.close();
    });

    // ========== TC_NO_0379 =====================
    // TC_NO_0379 = Verify deactivated backoffice user cannot login and sees validation message
    // Priority   = High
    // =========================================
    test('TC_NO_0379: Verify deactivated backoffice user cannot login and sees validation message', async ({ page }) => {
        const loginPage = new LoginPage(page);

        await step('Attempt login with deactivated backoffice user credentials', async () => {
            await loginPage.goto();
            await loginPage.login(CREDENTIALS.deactivatedUser.email, CREDENTIALS.deactivatedUser.password);
        });

        await step('Verify user stays on login page and sees validation message', async () => {
            // Deactivated account should not reach login-choice.
            await expect(page).not.toHaveURL(/\/backoffice\/login-choice/);
            await expect(page).toHaveURL(/\/backoffice\/login/);

            const hasValidationMessage = await detectLoginValidationMessage(page, 12000);
            expect(hasValidationMessage).toBeTruthy();
        });
    });
});

});
