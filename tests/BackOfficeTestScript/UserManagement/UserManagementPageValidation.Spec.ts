import { test, expect } from '../shared/fixtures';
import { getCreateUserDataFromFakeNameGenerator } from './UserManagementTestUtils';
import { expectStillVisibleAfterSettle } from '../../../pages/shared/wait-utils';
import { step } from '../../shared/step-logger';

test.describe('User Management Page', () => {

test.describe('User Management - Validation Tests', () => {

    // ========== TC_NO_0366 =====================
    // TC_NO_0366 = Verify clearing search input resets query and keeps page stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0366: Verify clearing search input resets query and keeps page stable', async ({ userManagementPage }) => {
        await expect(userManagementPage.searchInput).toBeVisible();

        await userManagementPage.searchUser('admin');
        await userManagementPage.clearSearch();
        await expect(userManagementPage.searchInput).toHaveValue('');
        await expect(
            userManagementPage.userTable.or(userManagementPage.noResultsMessage).first(),
        ).toBeVisible();
    });

    // ========== TC_NO_0367 =====================
    // TC_NO_0367 = Verify whitespace-only search does not break User Management page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0367: Verify whitespace-only search does not break User Management page', async ({ page, userManagementPage }) => {
        await expect(userManagementPage.searchInput).toBeVisible();

        await userManagementPage.searchUser('     ');
        await expect(userManagementPage.pageHeading).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\/users/);
    });

    // ========== TC_NO_0368 =====================
    // TC_NO_0368 = Verify special-character search input is handled safely
    // Priority   = Medium
    // =========================================
    test('TC_NO_0368: Verify special-character search input is handled safely', async ({ page, userManagementPage }) => {
        await expect(userManagementPage.searchInput).toBeVisible();

        await userManagementPage.searchUser('<script>alert(1)</script>');
        await expect(userManagementPage.pageHeading).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\/users/);
    });

    // ========== TC_NO_0369 =====================
    // TC_NO_0369 = Verify long search input is accepted without crashing
    // Priority   = Medium
    // =========================================
    test('TC_NO_0369: Verify long search input is accepted without crashing', async ({ page, userManagementPage }) => {
        await expect(userManagementPage.searchInput).toBeVisible();

        await userManagementPage.searchUser('a'.repeat(120));
        await expect(userManagementPage.pageHeading).toBeVisible();
        await expect(page).toHaveURL(/\/backoffice\/users/);
    });

    // ========== TC_NO_0370 =====================
    // TC_NO_0370 = Verify Create User form blocks submission with empty mandatory fields
    // Priority   = High
    // =========================================
    test('TC_NO_0370: Verify Create User form blocks submission with empty mandatory fields', async ({ page, userManagementPage }) => {
        await expect(userManagementPage.addUserButton).toBeVisible();

        await userManagementPage.addUserButton.click();
        await userManagementPage.waitForCreateUserFormContent(25000);

        await expect(userManagementPage.createUserFormHeading).toBeVisible();
        await expect(userManagementPage.roleCombobox).toBeVisible();
        await expect(userManagementPage.firstNameInput).toBeVisible();
        await expect(userManagementPage.lastNameInput).toBeVisible();
        await expect(userManagementPage.emailInput).toBeVisible();
        await expect(userManagementPage.usernameInput).toBeVisible();
        await expect(userManagementPage.getAssignAllHotelAccessCheckbox()).toBeVisible();
        await expect(userManagementPage.assignHotelInput).toBeVisible();
        await expect(userManagementPage.assignHotelsByCountryCombobox).toBeVisible();
        await expect(userManagementPage.removeHotelInput).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Create Hotel')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Manage Hotel')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Manage Reseller')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Manage White Label Partner')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('View Hotel')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Manage Media')).toBeVisible();
        await expect(userManagementPage.getModuleAccessCheckbox('Task Status')).toBeVisible();

        await userManagementPage.formCreateUserButton.click();

        // This app rejects invalid submits silently (see CLAUDE.md) — the form staying open IS
        // the rejection.
        await expectStillVisibleAfterSettle(userManagementPage.createUserFormHeading);
    });

    // ========== TC_NO_0378 =====================
    // TC_NO_0378 = Verify Edit User blocks Save Changes on invalid email format
    // Priority   = High
    // =========================================
    test('TC_NO_0378: Verify Edit User blocks Save Changes on invalid email format', async ({ userManagementPage }) => {
        await userManagementPage.waitForListContent(25000);

        const editButtons = userManagementPage.getEditButtons();
        await expect(editButtons.first()).toBeVisible();
        await editButtons.first().click();
        await userManagementPage.waitForCreateUserFormContent(25000);
        await expect(userManagementPage.editUserFormHeading).toBeVisible();

        const originalEmail = (await userManagementPage.emailInput.inputValue()).trim();
        await userManagementPage.emailInput.fill('invalid-email');
        await userManagementPage.formSaveChangesButton.click();

        // This app rejects invalid submits silently (see CLAUDE.md) — the form staying open IS
        // the rejection. The previous three-way OR ending in "...or the edit form is still
        // visible" made the whole assertion unfalsifiable.
        await expectStillVisibleAfterSettle(userManagementPage.editUserFormHeading);

        await userManagementPage.emailInput.fill(originalEmail);
        await userManagementPage.formCancelButton.click();
    });

    // ========== TC_NO_0612 =====================
    // TC_NO_0612 = Verify Create User form blocks submit when the email is already in use
    // Priority   = High
    // Confirmed live 2026-07-24: attempting to create a second user with an already-used email
    // (different name/username) is rejected and stays on the Create form. Creates one dedicated
    // test user via the fake-identity helper (same as TC_NO_0376) to establish the "already in
    // use" email — the duplicate attempt itself never persists, so only one record is added.
    // =========================================
    test('TC_NO_0612: Verify Create User form blocks submit when the email is already in use', async ({ page, userManagementPage }) => {
        test.setTimeout(90000);
        await expect(userManagementPage.addUserButton).toBeVisible();

        const testUser = await getCreateUserDataFromFakeNameGenerator(page.context());

        await step('Create the original user', async () => {
            await userManagementPage.addUserButton.click();
            await userManagementPage.waitForCreateUserFormContent(25000);
            await userManagementPage.selectComboboxOption(userManagementPage.roleCombobox, 'Support');
            await userManagementPage.firstNameInput.fill(testUser.firstName);
            await userManagementPage.lastNameInput.fill(testUser.lastName);
            await userManagementPage.emailInput.fill(testUser.email);
            // TODO(verify-live): confirm whether Username is ALWAYS auto-generated from the name;
            // if so this branch and its sibling below can be replaced with a direct assertion.
            const autoUsername = (await userManagementPage.usernameInput.inputValue()).trim();
            if (!autoUsername) {
                await userManagementPage.usernameInput.fill(testUser.username);
            }
            await userManagementPage.formCreateUserButton.click();
            await expect(page).toHaveURL(/\/backoffice\/users/, { timeout: 20000 });
            await userManagementPage.waitForListContent(25000);
        });

        await step('Attempt to create a second user with the same email and verify it is rejected', async () => {
            await userManagementPage.addUserButton.click();
            await userManagementPage.waitForCreateUserFormContent(25000);
            await userManagementPage.selectComboboxOption(userManagementPage.roleCombobox, 'Support');
            await userManagementPage.firstNameInput.fill('Duplicate');
            await userManagementPage.lastNameInput.fill('EmailTest');
            await userManagementPage.emailInput.fill(testUser.email);
            const autoUsername = (await userManagementPage.usernameInput.inputValue()).trim();
            if (!autoUsername) {
                await userManagementPage.usernameInput.fill(`duplicate.emailtest.${Date.now()}`);
            }
            await userManagementPage.formCreateUserButton.click();
            await expectStillVisibleAfterSettle(userManagementPage.createUserFormHeading);
        });
    });
});

});
