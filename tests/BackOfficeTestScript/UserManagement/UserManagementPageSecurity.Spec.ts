import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { UserManagementPage } from '../../../pages/BackOfficePages/UserManagement/UserManagementPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;
const DEACTIVATED_USER_EMAIL = 'testingvedvaani@gmail.com';
const DEACTIVATED_USER_PASSWORD = 'Rt*tLYQR57C$';
const DEACTIVATION_REASON = 'Other';
const DEACTIVATION_NOTE = 'Testing purpose';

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

    async function submitDeactivateWithReason(page: import('@playwright/test').Page) {
        const dialog = page.getByRole('dialog', { name: /Deactivate User/i }).first();
        await expect(dialog).toBeVisible();

        const reasonCombobox = dialog.getByRole('combobox', { name: /Reason for Deactivation/i }).first();
        if (await reasonCombobox.isVisible().catch(() => false)) {
            await reasonCombobox.click();
            const otherOption = page.getByRole('option', { name: new RegExp(`^${DEACTIVATION_REASON}$`, 'i') }).first();
            if (await otherOption.isVisible().catch(() => false)) {
                await otherOption.click();
            }
        } else {
            const otherRadio = dialog.getByRole('radio', { name: /other/i }).first();
            if (await otherRadio.isVisible().catch(() => false)) {
                await otherRadio.check().catch(async () => {
                    await otherRadio.click();
                });
            }
        }

        const noteInput = dialog.getByRole('textbox', { name: /Please specify/i }).first();
        const noteTextarea = dialog.locator('textarea[placeholder*="specific reason" i], textarea[placeholder*="reason" i], textarea').first();
        if (await noteInput.isVisible().catch(() => false)) {
            await noteInput.fill(DEACTIVATION_NOTE);
        } else if (await noteTextarea.isVisible().catch(() => false)) {
            await noteTextarea.fill(DEACTIVATION_NOTE);
        }

        const confirmDeactivate = dialog.getByRole('button', { name: /Confirm Deactivation|Deactivate|Confirm|Continue|Submit|Save/i }).first();
        await expect(confirmDeactivate).toBeVisible();
        await confirmDeactivate.click();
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
    test('TC_NO_0379: Verify deactivated backoffice user cannot login and sees validation message', async ({ page, browser }) => {
        await test.step('Login as admin and open User Management page', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getUserManagementMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/users/);
            await userManagementPage.waitForListContent(25000);
        });

        await test.step('Search target user and ensure user is deactivated', async () => {
            await userManagementPage.searchUser(DEACTIVATED_USER_EMAIL);
            await page.waitForTimeout(1500);

            const userRow = page.locator('table tbody tr').filter({
                has: page.getByText(new RegExp(DEACTIVATED_USER_EMAIL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')),
            }).first();

            const rowVisible = await userRow.isVisible().catch(() => false);
            expect(rowVisible).toBeTruthy();

            const hasDeactivate = await userRow.getByRole('button', { name: /^Deactivate$/i }).first().isVisible().catch(() => false);
            const hasReactivate = await userRow.getByRole('button', { name: /Reactivate/i }).first().isVisible().catch(() => false);

            // If already deactivated, reactivate first so we can perform requested deactivation reason flow.
            if (hasReactivate && !hasDeactivate) {
                await userRow.getByRole('button', { name: /Reactivate/i }).first().click();
                const confirmReactivate = page.getByRole('button', { name: /Reactivate|Confirm|Continue|Yes/i }).first();
                if (await confirmReactivate.isVisible().catch(() => false)) {
                    await confirmReactivate.click();
                }
                await page.waitForTimeout(1500);
                await userManagementPage.searchUser(DEACTIVATED_USER_EMAIL);
                await page.waitForTimeout(1500);
            }

            const refreshedRow = page.locator('table tbody tr').filter({
                has: page.getByText(new RegExp(DEACTIVATED_USER_EMAIL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')),
            }).first();
            await expect(refreshedRow).toBeVisible();

            const deactivateBtn = refreshedRow.getByRole('button', { name: /^Deactivate$/i }).first();
            await expect(deactivateBtn).toBeVisible();
            await deactivateBtn.click();

            await submitDeactivateWithReason(page);
            await page.waitForTimeout(1800);

            await userManagementPage.searchUser(DEACTIVATED_USER_EMAIL);
            await page.waitForTimeout(1200);
            const finalRow = page.locator('table tbody tr').filter({
                has: page.getByText(new RegExp(DEACTIVATED_USER_EMAIL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')),
            }).first();
            await expect(finalRow).toBeVisible();
            const finalHasReactivate = await finalRow.getByRole('button', { name: /Reactivate/i }).first().isVisible().catch(() => false);
            expect(finalHasReactivate).toBeTruthy();

        });

        await test.step('Attempt login with deactivated user in fresh context', async () => {
            const freshContext = await browser.newContext();
            const freshPage = await freshContext.newPage();
            const freshLogin = new LoginPage(freshPage);

            await freshLogin.goto();
            await freshLogin.login(DEACTIVATED_USER_EMAIL, DEACTIVATED_USER_PASSWORD);

            // Deactivated account should not reach login-choice.
            await expect(freshPage).not.toHaveURL(/\/backoffice\/login-choice/);
            await expect(freshPage).toHaveURL(/\/backoffice\/login/);

            // Validate error message/toast is shown for blocked login.
            const hasValidationMessage = await detectLoginValidationMessage(freshPage, 12000);
            expect(hasValidationMessage).toBeTruthy();

            await freshContext.close();
        });
    });
});

});

