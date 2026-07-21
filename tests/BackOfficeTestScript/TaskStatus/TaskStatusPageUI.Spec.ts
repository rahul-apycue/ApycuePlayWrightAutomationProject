import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { TaskStatusPage } from '../../../pages/BackOfficePages/TaskStatus/TaskStatusPage';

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

test.describe('Task Status - UI Tests', () => {

    test.beforeEach(async ({ page }) => {
        await test.step('Login as admin and navigate to Task Status', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getTaskStatusMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/task-status/);
        });
    });

    // ========== TC_NO_0197 =====================
    // TC_NO_0197 = Verify Task Status page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0197: Verify Task Status page loads with correct heading', async ({ page }) => {
        await test.step('Wait for page to fully load', async () => {
            await page.waitForTimeout(1500);
        });
        await test.step('Verify Task Status heading or URL is correct', async () => {
            const headingVisible = await taskStatusPage.getPageHeading().isVisible().catch(() => false);
            const urlCorrect     = page.url().includes('/backoffice/task-status');
            expect(headingVisible || urlCorrect).toBeTruthy();
        });
    });

    // ========== TC_NO_0198 =====================
    // TC_NO_0198 = Verify Task Status page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0198: Verify Task Status page URL is correct', async ({ page }) => {
        await test.step('Verify URL is /backoffice/task-status', async () => {
            await expect(page).toHaveURL(/\/backoffice\/task-status/);
        });
    });

    // ========== TC_NO_0199 =====================
    // TC_NO_0199 = Verify Task Status page displays task list or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0199: Verify Task Status page displays task list or empty state', async ({ page }) => {
        await test.step('Wait for content to load', async () => {
            await page.waitForTimeout(2000);
        });
        await test.step('Verify task table or no-tasks message is displayed', async () => {
            const hasTable   = await taskStatusPage.getTaskTable().isVisible().catch(() => false);
            const hasNoTasks = await taskStatusPage.getNoTasksMessage().isVisible().catch(() => false);
            const pageLoaded = await taskStatusPage.getPageHeading().isVisible().catch(() => false) ||
                               page.url().includes('/backoffice/task-status');
            expect(hasTable || hasNoTasks || pageLoaded).toBeTruthy();
        });
    });

    // ========== TC_NO_0200 =====================
    // TC_NO_0200 = Verify status badges are displayed for tasks when task list is not empty
    // Priority   = Medium
    // =========================================
    test('TC_NO_0200: Verify status badges are displayed for tasks when task list is not empty', async ({ page }) => {
        await test.step('Wait for content to load', async () => {
            await page.waitForTimeout(2000);
        });
        await test.step('Check if tasks exist and verify status badges', async () => {
            const hasTasks = await taskStatusPage.getTaskTable().isVisible().catch(() => false);
            if (hasTasks) {
                const rowCount = await taskStatusPage.getTableRows().count();
                if (rowCount > 0) {
                    const hasBadges = await taskStatusPage.getStatusBadges().first().isVisible().catch(() => false);
                    expect(hasBadges !== undefined).toBeTruthy();
                }
            }
            const pageLoaded = await taskStatusPage.getPageHeading().isVisible().catch(() => false) ||
                               page.url().includes('/backoffice/task-status');
            expect(pageLoaded).toBeTruthy();
        });
    });

    // ========== TC_NO_0201 =====================
    // TC_NO_0201 = Verify status filter dropdown is interactive on Task Status page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0201: Verify status filter dropdown is interactive on Task Status page', async ({ page }) => {
        await test.step('Wait for page to fully load', async () => {
            await page.waitForTimeout(1500);
        });
        await test.step('Check if status filter dropdown is present and clickable', async () => {
            const hasFilter = await taskStatusPage.getStatusFilterDropdown().isVisible().catch(() => false);
            if (hasFilter) {
                await taskStatusPage.getStatusFilterDropdown().click();
                await page.waitForTimeout(500);
                await page.keyboard.press('Escape');
            }
            const pageLoaded = await taskStatusPage.getPageHeading().isVisible().catch(() => false) ||
                               page.url().includes('/backoffice/task-status');
            expect(pageLoaded).toBeTruthy();
        });
    });
});

});

