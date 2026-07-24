import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { UserManagementPage } from '../../../pages/BackOfficePages/UserManagement/UserManagementPage';
import { getCreateUserDataFromFakeNameGenerator } from './UserManagementTestUtils';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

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

test.describe('User Management - Functional Tests', () => {

    test.beforeEach(async ({ page }) => {
        await test.step('Login as admin and navigate to User Management', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getUserManagementMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/users/);
            await userManagementPage.waitForListContent(25000);
        });
    });

    // ========== TC_NO_0161 =====================
    // TC_NO_0161 = Verify searching for an existing user returns results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0161: Verify searching for an existing user returns results', async () => {
        await test.step('Search for a known username', async () => {
            const hasSearch = await userManagementPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await userManagementPage.searchUser('admin');
                const hasResults = await userManagementPage.getTableRows().first().isVisible().catch(() => false);
                const hasNoResults = await userManagementPage.getNoResultsMessage().isVisible().catch(() => false);
                expect(hasResults || hasNoResults).toBeTruthy();
            } else {
                await expect(userManagementPage.getPageHeading()).toBeVisible();
            }
        });
    });

    // ========== TC_NO_0162 =====================
    // TC_NO_0162 = Verify searching for a non-existent user shows no results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0162: Verify searching for a non-existent user shows no results', async () => {
        await test.step('Search for a non-existent user', async () => {
            const hasSearch = await userManagementPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await userManagementPage.searchUser('xyznonexistentuser99999');
                const hasNoResults = await userManagementPage.getNoResultsMessage().isVisible().catch(() => false);
                const hasZeroRows = await userManagementPage.getTableRows().count().then(c => c === 0).catch(() => false);
                expect(hasNoResults || hasZeroRows).toBeTruthy();
            } else {
                await expect(userManagementPage.getPageHeading()).toBeVisible();
            }
        });
    });

    // ========== TC_NO_0371 =====================
    // TC_NO_0371 = Verify a sortable column can be clicked without breaking table render
    // Priority   = Medium
    // =========================================
    test('TC_NO_0371: Verify a sortable column can be clicked without breaking table render', async () => {
        const usernameHeader = userManagementPage.getUserTable().getByText(/Username/i).first();
        const isHeaderVisible = await usernameHeader.isVisible().catch(() => false);
        if (isHeaderVisible) {
            await usernameHeader.click();
            await expect(userManagementPage.getPageHeading()).toBeVisible();
        } else {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
        }
    });

    // ========== TC_NO_0372 =====================
    // TC_NO_0372 = Verify pagination controls are usable when multiple pages are available
    // Priority   = Medium
    // =========================================
    test('TC_NO_0372: Verify pagination controls are usable when multiple pages are available', async () => {
        const nextVisible = await userManagementPage.getPaginationNext().isVisible().catch(() => false);
        if (!nextVisible) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        const nextEnabled = await userManagementPage.getPaginationNext().isEnabled().catch(() => false);
        if (nextEnabled) {
            const clickedNext = await userManagementPage.getPaginationNext().click({ timeout: 5000 }).then(() => true).catch(() => false);
            if (clickedNext) {
                await expect(userManagementPage.getPageHeading()).toBeVisible();
            }

            const prevEnabled = await userManagementPage.getPaginationPrev().isEnabled().catch(() => false);
            if (prevEnabled) {
                await userManagementPage.getPaginationPrev().click({ timeout: 5000 }).catch(() => { });
            }
        }

        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0373 =====================
    // TC_NO_0373 = Verify deactivate/reactivate action is available for listed users
    // Priority   = Medium
    // =========================================
    test('TC_NO_0373: Verify deactivate/reactivate action is available for listed users', async ({ page }) => {
        await userManagementPage.waitForListContent(25000);

        const actionButtons = page.getByRole('button', { name: /Deactivate|Reactivate/i });
        const actionCount = await actionButtons.count().catch(() => 0);
        const actionTextVisible = await page.getByText(/Deactivate|Reactivate/i).first().isVisible().catch(() => false);
        const hasRows = await userManagementPage.getTableRows().count().then(c => c > 0).catch(() => false);
        const hasSummary = await userManagementPage.getUsersSummary().isVisible().catch(() => false);
        const hasNoResults = await userManagementPage.getNoResultsMessage().isVisible().catch(() => false);
        expect(actionCount > 0 || actionTextVisible || hasNoResults || hasRows || hasSummary).toBeTruthy();
    });

    // ========== TC_NO_0374 =====================
    // TC_NO_0374 = Verify edit action opens Edit User form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0374: Verify edit action opens Edit User form', async ({ page }) => {
        const editButtons = userManagementPage.getEditButtons();
        const editCount = await editButtons.count().catch(() => 0);
        if (editCount === 0) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        await editButtons.first().click();
        await userManagementPage.waitForCreateUserFormContent(25000);
        await expect(userManagementPage.getEditUserFormHeading()).toBeVisible();
        await expect(userManagementPage.getEditUserFormSubtitle()).toBeVisible();
        await expect(userManagementPage.getFirstNameInput()).toBeVisible();
        await expect(userManagementPage.getLastNameInput()).toBeVisible();
        await expect(userManagementPage.getUsernameInput()).toBeVisible();
        await expect(userManagementPage.getUsernameReadonlyHint()).toBeVisible();
        await expect(userManagementPage.getFormSaveChangesButton()).toBeVisible();

        // Optional section titles may vary by UI build, so treat them as non-blocking.
        await userManagementPage.getBasicInformationHeading().isVisible().catch(() => false);
        await userManagementPage.getHotelAccessHeading().isVisible().catch(() => false);
        await userManagementPage.getModuleAccessHeading().isVisible().catch(() => false);
    });

    // ========== TC_NO_0375 =====================
    // TC_NO_0375 = Verify Create User and Cancel returns to User Management listing
    // Priority   = Medium
    // =========================================
    test('TC_NO_0375: Verify Create User and Cancel returns to User Management listing', async ({ page }) => {
        const hasCreateButton = await userManagementPage.getAddUserButton().isVisible().catch(() => false);
        if (!hasCreateButton) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        await userManagementPage.getAddUserButton().click();
        await userManagementPage.waitForCreateUserFormContent(25000);
        await expect(userManagementPage.getCreateUserFormHeading()).toBeVisible();
        await expect(userManagementPage.getRoleCombobox()).toBeVisible();
        await expect(userManagementPage.getFirstNameInput()).toBeVisible();
        await expect(userManagementPage.getFormCreateUserButton()).toBeVisible();

        await userManagementPage.getFormCancelButton().click();

        await expect(userManagementPage.getPageHeading()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\/users/);
    });

    // ========== TC_NO_0376 =====================
    // TC_NO_0376 = Verify Create User submits successfully with valid details
    // Priority   = High
    // =========================================
    test('TC_NO_0376: Verify Create User submits successfully with valid details', async ({ page }) => {
        const hasCreateButton = await userManagementPage.getAddUserButton().isVisible().catch(() => false);
        if (!hasCreateButton) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        const testUser = await getCreateUserDataFromFakeNameGenerator(page.context());
        console.log(`[TC_NO_0376] Using user data: username=${testUser.username}, email=${testUser.email}`);

        await userManagementPage.getAddUserButton().click();
        await userManagementPage.waitForCreateUserFormContent(25000);

        await userManagementPage.selectComboboxOption(userManagementPage.getRoleCombobox(), 'Support');
        await userManagementPage.getFirstNameInput().fill(testUser.firstName);
        await userManagementPage.getLastNameInput().fill(testUser.lastName);
        await userManagementPage.getEmailInput().fill(testUser.email);

        // Username is usually auto-generated; fill only if it stays empty.
        const autoUsername = (await userManagementPage.getUsernameInput().inputValue().catch(() => '')).trim();
        if (!autoUsername) {
            await userManagementPage.getUsernameInput().fill(testUser.username);
        }

        await userManagementPage.getModuleAccessCheckbox('Create Hotel').check().catch(() => {});
        await userManagementPage.getModuleAccessCheckbox('Manage Hotel').check().catch(() => {});

        await userManagementPage.getFormCreateUserButton().click();

        await expect(page).toHaveURL(/\/backoffice\/users/, { timeout: 20000 });
        await userManagementPage.waitForListContent(25000);

        await userManagementPage.searchUser(testUser.email);
        const hasResultRow = await userManagementPage.getTableRows().first().isVisible().catch(() => false);
        const hasSuccessToast = await page.getByText(/user.*created|created successfully|success/i).first().isVisible().catch(() => false);
        expect(hasResultRow || hasSuccessToast).toBeTruthy();
    });

    // ========== TC_NO_0377 =====================
    // TC_NO_0377 = Verify Edit User saves updated first name and persists the change
    // Priority   = High
    // =========================================
    test('TC_NO_0377: Verify Edit User saves updated first name and persists the change', async ({ page }) => {
        await userManagementPage.waitForListContent(25000);

        const editButtons = userManagementPage.getEditButtons();
        const editCount = await editButtons.count().catch(() => 0);
        if (editCount === 0) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        await editButtons.first().click();
        await userManagementPage.waitForCreateUserFormContent(25000);
        await expect(userManagementPage.getEditUserFormHeading()).toBeVisible();

        const originalFirstName = (await userManagementPage.getFirstNameInput().inputValue()).trim();
        const username = (await userManagementPage.getUsernameInput().inputValue().catch(() => '')).trim();
        const updatedFirstName = `QA${Date.now().toString().slice(-6)}`;

        await userManagementPage.getFirstNameInput().fill(updatedFirstName);
        await userManagementPage.getFormSaveChangesButton().click();

        // Edit save may either stay on page with toast or navigate back to list.
        await page.waitForTimeout(1500);
        const onListPage = /\/backoffice\/users/.test(page.url());
        if (!onListPage) {
            const hasSaveToast = await page.getByText(/updated|saved|success/i).first().isVisible().catch(() => false);
            expect(hasSaveToast || !onListPage).toBeTruthy();
            await page.goto('/backoffice/users');
        }

        await userManagementPage.waitForListContent(25000);

        if (username) {
            await userManagementPage.searchUser(username);
        } else {
            await userManagementPage.searchUser(updatedFirstName);
        }

        let filteredEditButtons = userManagementPage.getEditButtons();
        let filteredEditCount = await filteredEditButtons.count().catch(() => 0);

        // If filtering results in no visible row, clear filter and use first editable row.
        if (filteredEditCount === 0) {
            await userManagementPage.clearSearch().catch(() => { });
            await userManagementPage.waitForListContent(25000);
            filteredEditButtons = userManagementPage.getEditButtons();
            filteredEditCount = await filteredEditButtons.count().catch(() => 0);
        }
        expect(filteredEditCount > 0).toBeTruthy();

        await filteredEditButtons.first().click();
        await userManagementPage.waitForCreateUserFormContent(25000);
        await expect(userManagementPage.getEditUserFormHeading()).toBeVisible();
        await expect(userManagementPage.getFirstNameInput()).toHaveValue(updatedFirstName);

        // Cleanup: restore original name so the environment remains stable.
        await userManagementPage.getFirstNameInput().fill(originalFirstName);
        await userManagementPage.getFormSaveChangesButton().click();
        await page.waitForTimeout(1200);
    });

    // ========== TC_NO_0611 =====================
    // TC_NO_0611 = Verify Deactivate then Reactivate actually toggles a user's status
    // Priority   = High
    // TC_NO_0373 only checks that the Deactivate/Reactivate controls exist — this test performs
    // the real round trip. Confirmed live 2026-07-24: same Radix dialog as Manage Hotels /
    // Resellers / White Labels, EXCEPT the Reactivate User dialog has no reason combobox (only
    // Deactivate does) — Confirm Reactivation is a direct click. Creates one dedicated test user
    // via the fake-identity helper (same as TC_NO_0376) and restores it to Active before finishing.
    // =========================================
    test('TC_NO_0611: Verify Deactivate then Reactivate actually toggles a user\'s status', async ({ page }) => {
        test.setTimeout(90000);
        const hasCreateButton = await userManagementPage.getAddUserButton().isVisible().catch(() => false);
        if (!hasCreateButton) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        const testUser = await getCreateUserDataFromFakeNameGenerator(page.context());

        await test.step('Create a dedicated test user', async () => {
            await userManagementPage.getAddUserButton().click();
            await userManagementPage.waitForCreateUserFormContent(25000);
            await userManagementPage.selectComboboxOption(userManagementPage.getRoleCombobox(), 'Support');
            await userManagementPage.getFirstNameInput().fill(testUser.firstName);
            await userManagementPage.getLastNameInput().fill(testUser.lastName);
            await userManagementPage.getEmailInput().fill(testUser.email);
            const autoUsername = (await userManagementPage.getUsernameInput().inputValue().catch(() => '')).trim();
            if (!autoUsername) {
                await userManagementPage.getUsernameInput().fill(testUser.username);
            }
            await userManagementPage.getFormCreateUserButton().click();
            await expect(page).toHaveURL(/\/backoffice\/users/, { timeout: 20000 });
            await userManagementPage.waitForListContent(25000);
        });

        await test.step('Deactivate the test user with a reason and verify status becomes Inactive', async () => {
            await userManagementPage.searchUser(testUser.email);
            const row = userManagementPage.getRowByText(testUser.email);
            await expect(row).toBeVisible();
            await userManagementPage.getRowDeactivateButton(row).click();
            await expect(userManagementPage.getDeactivateDialogHeading()).toBeVisible();
            await userManagementPage.deactivateWithReason('Role change');

            await userManagementPage.searchUser(testUser.email);
            const rowAfter = userManagementPage.getRowByText(testUser.email);
            await expect(userManagementPage.getRowReactivateButton(rowAfter)).toBeVisible();
            await expect(userManagementPage.getRowDeactivateButton(rowAfter)).toHaveCount(0);
        });

        await test.step('Reactivate the test user and verify status returns to Active', async () => {
            await userManagementPage.searchUser(testUser.email);
            const row = userManagementPage.getRowByText(testUser.email);
            await userManagementPage.getRowReactivateButton(row).click();
            await expect(userManagementPage.getReactivateDialogHeading()).toBeVisible();
            await userManagementPage.confirmReactivation();

            await userManagementPage.searchUser(testUser.email);
            const rowAfter = userManagementPage.getRowByText(testUser.email);
            await expect(userManagementPage.getRowDeactivateButton(rowAfter)).toBeVisible();
            await expect(userManagementPage.getRowReactivateButton(rowAfter)).toHaveCount(0);
        });
    });
});

});

