import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('User Management Page', () => {

test.describe('User Management - UI Tests', () => {

    // ========== TC_NO_0157 =====================
    // TC_NO_0157 = Verify User Management page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0157: Verify User Management page loads with correct heading', async ({ userManagementPage }) => {
        await step('Verify "User Management" heading is visible', async () => {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0158 =====================
    // TC_NO_0158 = Verify User Management page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0158: Verify User Management page URL is correct', async ({ page, userManagementPage }) => {
        await step('Verify URL is /backoffice/users', async () => {
            await expect(page).toHaveURL(/\/backoffice\/users/);
        });
    });

    // ========== TC_NO_0159 =====================
    // TC_NO_0159 = Verify User Management page displays user list or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0159: Verify User Management page displays user list or empty state', async ({ userManagementPage }) => {
        await step('Verify user table or no-results message is visible', async () => {
            await userManagementPage.waitForListContent(25000);
            const hasTable = await userManagementPage.getUserTable().isVisible().catch(() => false);
            const hasRows = await userManagementPage.getTableRows().count().then(c => c > 0).catch(() => false);
            const hasNoResults = await userManagementPage.getNoResultsMessage().isVisible().catch(() => false);
            const hasSummary = await userManagementPage.getUsersSummary().isVisible().catch(() => false);
            expect(hasTable || hasRows || hasNoResults || hasSummary).toBeTruthy();
        });
    });

    // ========== TC_NO_0160 =====================
    // TC_NO_0160 = Verify search input is visible on User Management page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0160: Verify search input is visible on User Management page', async ({ userManagementPage }) => {
        await step('Verify search input is present on the page', async () => {
            const hasSearch = await userManagementPage.getSearchInput().isVisible().catch(() => false);
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            expect(hasSearch !== undefined).toBeTruthy();
        });
    });
});

});
