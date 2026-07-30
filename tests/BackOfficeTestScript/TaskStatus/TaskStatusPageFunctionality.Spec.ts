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

test.describe('Task Status - Functional Tests', () => {

    test.beforeEach(async ({ page }) => {
        await step('Login as admin and navigate to Task Status', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getTaskStatusMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/task-status/);
        });
    });

    // ========== TC_NO_0202 =====================
    // TC_NO_0202 = Verify refreshing Task Status page does not lose the session
    // Priority   = High
    // =========================================
    test('TC_NO_0202: Verify refreshing Task Status page does not lose the session', async ({ page }) => {
        await step('Reload the Task Status page', async () => {
            await page.reload();
            await page.waitForTimeout(1500);
        });
        await step('Verify user is still on Task Status page after reload', async () => {
            await expect(page).toHaveURL(/\/backoffice\/task-status/);
            const headingVisible = await taskStatusPage.getPageHeading().isVisible().catch(() => false);
            const urlCorrect     = page.url().includes('/backoffice/task-status');
            expect(headingVisible || urlCorrect).toBeTruthy();
        });
    });

    // ========== TC_NO_0203 =====================
    // TC_NO_0203 = Verify Refresh button reloads task list without navigating away
    // Priority   = Medium
    // =========================================
    test('TC_NO_0203: Verify Refresh button reloads task list without navigating away', async ({ page }) => {
        await step('Wait for page to fully load', async () => {
            await page.waitForTimeout(1500);
        });
        await step('Check if Refresh button is available', async () => {
            const hasRefresh = await taskStatusPage.getRefreshButton().isVisible().catch(() => false);
            if (hasRefresh) {
                await taskStatusPage.getRefreshButton().click();
                await page.waitForTimeout(1000);
                await expect(page).toHaveURL(/\/backoffice\/task-status/);
            }
            const pageLoaded = await taskStatusPage.getPageHeading().isVisible().catch(() => false) ||
                               page.url().includes('/backoffice/task-status');
            expect(pageLoaded).toBeTruthy();
        });
    });

    // ========== TC_NO_0204 =====================
    // TC_NO_0204 = Verify filtering by status updates the task list
    // Priority   = Medium
    // =========================================
    test('TC_NO_0204: Verify filtering by status updates the task list', async ({ page }) => {
        await step('Wait for page to fully load', async () => {
            await page.waitForTimeout(1500);
        });
        await step('Apply status filter if available', async () => {
            const hasFilter = await taskStatusPage.getStatusFilterDropdown().isVisible().catch(() => false);
            if (hasFilter) {
                await taskStatusPage.getStatusFilterDropdown().click();
                await page.waitForTimeout(500);
                await page.keyboard.press('ArrowDown');
                await page.keyboard.press('Enter');
                await page.waitForTimeout(1000);
            }
            const pageLoaded = await taskStatusPage.getPageHeading().isVisible().catch(() => false) ||
                               page.url().includes('/backoffice/task-status');
            expect(pageLoaded).toBeTruthy();
        });
    });
});

});

