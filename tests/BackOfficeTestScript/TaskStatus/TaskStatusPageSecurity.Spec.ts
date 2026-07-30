import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { TaskStatusPage } from '../../../pages/BackOfficePages/TaskStatus/TaskStatusPage';
import { step } from '../../shared/step-logger';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

// Task Status page is now view-only on the website — no longer under test.
test.describe.skip('Task Status Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let taskStatusPage: TaskStatusPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    taskStatusPage = new TaskStatusPage(page);
});

test.describe('Task Status - Security Tests', () => {

    // ========== TC_NO_0205 =====================
    // TC_NO_0205 = Verify restricted user CAN access Task Status page
    // Priority   = High
    // =========================================
    test('TC_NO_0205: Verify restricted user CAN access Task Status page', async ({ page }) => {
        await step('Login as restricted user', async () => {
            await loginPage.goto();
            await loginPage.login(RESTRICTED_EMAIL, RESTRICTED_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
        });
        await step('Verify Task Status menu is visible for restricted user', async () => {
            await expect(dashboardPage.getTaskStatusMenu()).toBeVisible();
        });
        await step('Click Task Status menu', async () => {
            await dashboardPage.getTaskStatusMenu().click();
        });
        await step('Verify restricted user can access the page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/task-status/);
        });
    });

    // ========== TC_NO_0206 =====================
    // TC_NO_0206 = Verify unauthenticated user cannot access Task Status via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0206: Verify unauthenticated user cannot access Task Status via direct URL', async ({ browser }) => {
        const context = await browser.newContext();
        const newPage = await context.newPage();

        await step('Navigate directly to /backoffice/task-status without login', async () => {
            await newPage.goto('/backoffice/task-status');
        });
        await step('Verify user is redirected to login page', async () => {
            await expect(newPage).not.toHaveURL(/\/backoffice\/task-status/);
        });

        await context.close();
    });
});

});

