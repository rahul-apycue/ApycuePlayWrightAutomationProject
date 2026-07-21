import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { UserManagementPage } from '../../../pages/BackOfficePages/UserManagement/UserManagementPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;
const DEACTIVATED_USER_EMAIL = process.env.DEACTIVATED_USER_EMAIL!;
const DEACTIVATED_USER_PASSWORD = process.env.DEACTIVATED_USER_PASSWORD!;

test.describe('User Management Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let userManagementPage: UserManagementPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    userManagementPage = new UserManagementPage(page);
});

test.describe('User Management - Security Tests', () => {

    async function detectLoginValidationMessage(page: import('@playwright/test').Page, timeoutMs = 12000): Promise<boolean> {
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

            await page.waitForTimeout(250);
        }

        return false;
    }

    // ========== TC_NO_0163 =====================
    // TC_NO_0163 = Verify restricted user cannot access User Management via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0163: Verify restricted user cannot access User Management via direct URL', async ({ page }) => {
        await test.step('Login as restricted user', async () => {
            await loginPage.goto();
            await loginPage.login(RESTRICTED_EMAIL, RESTRICTED_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Try to navigate to /backoffice/users directly', async () => {
            await page.goto('/backoffice/users');
        });
        await test.step('Verify access is denied or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/users$/);
        });
    });

    // ========== TC_NO_0164 =====================
    // TC_NO_0164 = Verify unauthenticated user cannot access User Management via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0164: Verify unauthenticated user cannot access User Management via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await test.step('Navigate directly to /backoffice/users without login', async () => {
            await newPage.goto('/backoffice/users');
        });
        await test.step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/users/);
        });

        await context.close();
    });

    // ========== TC_NO_0379 =====================
    // TC_NO_0379 = Verify deactivated backoffice user cannot login and sees validation message
    // Priority   = High
    // =========================================
    test('TC_NO_0379: Verify deactivated backoffice user cannot login and sees validation message', async ({ page }) => {
        await test.step('Attempt login with deactivated backoffice user credentials', async () => {
            await loginPage.goto();
            await loginPage.login(DEACTIVATED_USER_EMAIL, DEACTIVATED_USER_PASSWORD);
        });

        await test.step('Verify user stays on login page and sees validation message', async () => {
            // Deactivated account should not reach login-choice.
            await expect(page).not.toHaveURL(/\/backoffice\/login-choice/);
            await expect(page).toHaveURL(/\/backoffice\/login/);

            const hasValidationMessage = await detectLoginValidationMessage(page, 12000);
            expect(hasValidationMessage).toBeTruthy();
        });
    });
});

});

