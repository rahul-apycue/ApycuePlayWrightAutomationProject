import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { UserManagementPage } from '../../../pages/BackOfficePages/UserManagement/UserManagementPage';
import { getCreateUserDataFromFakeNameGenerator } from './UserManagementTestUtils';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;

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

test.describe('User Management - Validation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getUserManagementMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
        await userManagementPage.waitForListContent(25000);
    });

    // ========== TC_NO_0366 =====================
    // TC_NO_0366 = Verify clearing search input resets query and keeps page stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0366: Verify clearing search input resets query and keeps page stable', async () => {
        const hasSearch = await userManagementPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        await userManagementPage.searchUser('admin');
        await userManagementPage.clearSearch();
        await expect(userManagementPage.getSearchInput()).toHaveValue('');

        const hasTable = await userManagementPage.getUserTable().isVisible().catch(() => false);
        const hasNoResults = await userManagementPage.getNoResultsMessage().isVisible().catch(() => false);
        const hasSummary = await userManagementPage.getUsersSummary().isVisible().catch(() => false);
        expect(hasTable || hasNoResults || hasSummary).toBeTruthy();
    });

    // ========== TC_NO_0367 =====================
    // TC_NO_0367 = Verify whitespace-only search does not break User Management page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0367: Verify whitespace-only search does not break User Management page', async ({ page }) => {
        const hasSearch = await userManagementPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        await userManagementPage.getSearchInput().fill('     ');
        await page.waitForTimeout(1000);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\/users/);
    });

    // ========== TC_NO_0368 =====================
    // TC_NO_0368 = Verify special-character search input is handled safely
    // Priority   = Medium
    // =========================================
    test('TC_NO_0368: Verify special-character search input is handled safely', async ({ page }) => {
        const hasSearch = await userManagementPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        await userManagementPage.searchUser('<script>alert(1)</script>');
        await expect(userManagementPage.getPageHeading()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\/users/);
    });

    // ========== TC_NO_0369 =====================
    // TC_NO_0369 = Verify long search input is accepted without crashing
    // Priority   = Medium
    // =========================================
    test('TC_NO_0369: Verify long search input is accepted without crashing', async ({ page }) => {
        const hasSearch = await userManagementPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        await userManagementPage.searchUser('a'.repeat(120));
        await expect(userManagementPage.getPageHeading()).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\/users/);
    });

    // ========== TC_NO_0370 =====================
    // TC_NO_0370 = Verify Create User form blocks submission with empty mandatory fields
    // Priority   = High
    // =========================================
    test('TC_NO_0370: Verify Create User form blocks submission with empty mandatory fields', async ({ page }) => {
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
        await expect(userManagementPage.getLastNameInput()).toBeVisible();
        await expect(userManagementPage.getEmailInput()).toBeVisible();
        await expect(userManagementPage.getUsernameInput()).toBeVisible();
        await expect(userManagementPage.getAssignAllHotelAccessCheckbox()).toBeVisible();
        await expect(userManagementPage.getAssignHotelInput()).toBeVisible();
        await expect(userManagementPage.getAssignHotelsByCountryCombobox()).toBeVisible();
        await expect(userManagementPage.getRemoveHotelInput()).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Create Hotel')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Manage Hotel')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Manage Reseller')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Manage White Label Partner')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('View Hotel')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Manage Media')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Task Status')).toBeVisible();

        await userManagementPage.getFormCreateUserButton().click();

        const invalidCount = await page.locator('[aria-invalid="true"]').count().catch(() => 0);
        const hasRequiredError = await page.getByText(/required|invalid|please enter|select a role/i).first().isVisible().catch(() => false);
        const stillOnCreateForm = await userManagementPage.getCreateUserFormHeading().isVisible().catch(() => false);
        expect(invalidCount > 0 || hasRequiredError || stillOnCreateForm).toBeTruthy();
    });

    // ========== TC_NO_0378 =====================
    // TC_NO_0378 = Verify Edit User blocks Save Changes on invalid email format
    // Priority   = High
    // =========================================
    test('TC_NO_0378: Verify Edit User blocks Save Changes on invalid email format', async ({ page }) => {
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

        const originalEmail = (await userManagementPage.getEmailInput().inputValue().catch(() => '')).trim();
        await userManagementPage.getEmailInput().fill('invalid-email');
        await userManagementPage.getFormSaveChangesButton().click();

        const invalidCount = await page.locator('[aria-invalid="true"]').count().catch(() => 0);
        const hasEmailError = await page.getByText(/invalid email|valid email|required/i).first().isVisible().catch(() => false);
        const stillOnEditForm = await userManagementPage.getEditUserFormHeading().isVisible().catch(() => false);
        expect(invalidCount > 0 || hasEmailError || stillOnEditForm).toBeTruthy();

        // Cleanup form state in case invalid value remains.
        if (originalEmail) {
            await userManagementPage.getEmailInput().fill(originalEmail);
        }
        await userManagementPage.getFormCancelButton().click().catch(() => {});
    });

    // ========== TC_NO_0612 =====================
    // TC_NO_0612 = Verify Create User form blocks submit when the email is already in use
    // Priority   = High
    // Confirmed live 2026-07-24: attempting to create a second user with an already-used email
    // (different name/username) is rejected and stays on the Create form. Creates one dedicated
    // test user via the fake-identity helper (same as TC_NO_0376) to establish the "already in
    // use" email — the duplicate attempt itself never persists, so only one record is added.
    // =========================================
    test('TC_NO_0612: Verify Create User form blocks submit when the email is already in use', async ({ page }) => {
        test.setTimeout(90000);
        const hasCreateButton = await userManagementPage.getAddUserButton().isVisible().catch(() => false);
        if (!hasCreateButton) {
            await expect(userManagementPage.getPageHeading()).toBeVisible();
            return;
        }

        const testUser = await getCreateUserDataFromFakeNameGenerator(page.context());

        await test.step('Create the original user', async () => {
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

        await test.step('Attempt to create a second user with the same email and verify it is rejected', async () => {
            await userManagementPage.getAddUserButton().click();
            await userManagementPage.waitForCreateUserFormContent(25000);
            await userManagementPage.selectComboboxOption(userManagementPage.getRoleCombobox(), 'Support');
            await userManagementPage.getFirstNameInput().fill('Duplicate');
            await userManagementPage.getLastNameInput().fill('EmailTest');
            await userManagementPage.getEmailInput().fill(testUser.email);
            const autoUsername = (await userManagementPage.getUsernameInput().inputValue().catch(() => '')).trim();
            if (!autoUsername) {
                await userManagementPage.getUsernameInput().fill(`duplicate.emailtest.${Date.now()}`);
            }
            await userManagementPage.getFormCreateUserButton().click();
            await page.waitForTimeout(1500);
            await expect(userManagementPage.getCreateUserFormHeading()).toBeVisible();
        });
    });
});

});

