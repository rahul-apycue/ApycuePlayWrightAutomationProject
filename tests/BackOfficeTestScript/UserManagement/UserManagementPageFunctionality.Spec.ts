import { test, expect } from '../shared/fixtures';
import { getCreateUserDataFromFakeNameGenerator } from './UserManagementTestUtils';
import { step } from '../../shared/step-logger';

test.describe('User Management Page', () => {

test.describe('User Management - Functional Tests', () => {

    // ========== TC_NO_0161 =====================
    // TC_NO_0161 = Verify searching for an existing user returns results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0161: Verify searching for an existing user returns results', async ({ userManagementPage }) => {
        await step('Search for a known username', async () => {
            await expect(userManagementPage.searchInput).toBeVisible();
            await userManagementPage.searchUser('admin');
        });

        await step('Verify at least one matching user is listed', async () => {
            // The previous assertion accepted "rows OR a no-results message", which is satisfied by
            // any rendered page at all — including a search that returned nothing.
            await expect(userManagementPage.getTableRows().first()).toBeVisible();
        });
    });

    // ========== TC_NO_0162 =====================
    // TC_NO_0162 = Verify searching for a non-existent user shows no results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0162: Verify searching for a non-existent user shows no results', async ({ userManagementPage }) => {
        const missingUser = 'xyznonexistentuser99999';

        await step('Search for a non-existent user', async () => {
            await expect(userManagementPage.searchInput).toBeVisible();
            await userManagementPage.searchUser(missingUser);
        });

        await step('Verify no row matches the searched term', async () => {
            // Asserting "no row contains this text" rather than "a no-results message appeared"
            // holds whichever empty state the page renders, and still cannot pass vacuously.
            await expect(userManagementPage.getRowByText(missingUser)).toHaveCount(0);
        });
    });

    // ========== TC_NO_0371 =====================
    // TC_NO_0371 = Verify a sortable column can be clicked without breaking table render
    // Priority   = Medium
    // =========================================
    test('TC_NO_0371: Verify a sortable column can be clicked without breaking table render', async ({ userManagementPage }) => {
        const usernameHeader = userManagementPage.userTable.getByText(/Username/i).first();

        await step('Click the Username column header', async () => {
            await expect(usernameHeader).toBeVisible();
            await usernameHeader.click();
        });

        await step('Verify the table still renders', async () => {
            await expect(userManagementPage.pageHeading).toBeVisible();
            await expect(userManagementPage.userTable).toBeVisible();
        });
    });

    // ========== TC_NO_0372 =====================
    // TC_NO_0372 = Verify pagination controls are usable when multiple pages are available
    // Priority   = Medium
    // =========================================
    test('TC_NO_0372: Verify pagination controls are usable when multiple pages are available', async ({ userManagementPage }) => {
        const nextButton = userManagementPage.paginationNext;

        // Genuinely data-dependent: a list that fits on one page has no pagination to exercise.
        // Reported as SKIPPED with a reason rather than silently passing as if it had been tested.
        // eslint-disable-next-line playwright/no-conditional-in-test -- documented skip, not a hedge
        test.skip(!(await nextButton.isVisible()), 'Pagination is not shown — the user list fits on a single page.');
        // eslint-disable-next-line playwright/no-conditional-in-test -- documented skip, not a hedge
        test.skip(!(await nextButton.isEnabled()), 'Only one page of users exists — Next is disabled.');

        await step('Go to the next page and back', async () => {
            await nextButton.click();
            await expect(userManagementPage.userTable).toBeVisible();

            const prevButton = userManagementPage.paginationPrev;
            await expect(prevButton).toBeEnabled();
            await prevButton.click();
            await expect(userManagementPage.userTable).toBeVisible();
        });
    });

    // ========== TC_NO_0373 =====================
    // TC_NO_0373 = Verify deactivate/reactivate action is available for listed users
    // Priority   = Medium
    // =========================================
    test('TC_NO_0373: Verify deactivate/reactivate action is available for listed users', async ({ page, userManagementPage }) => {
        await userManagementPage.waitForListContent(25000);

        await step('Verify at least one row exposes a Deactivate/Reactivate control', async () => {
            // Previously a five-way OR ending in "...or the page has rows or a summary", which any
            // rendered list satisfies — the action buttons themselves were never actually required.
            await expect(page.getByRole('button', { name: /Deactivate|Reactivate/i }).first()).toBeVisible();
        });
    });

    // ========== TC_NO_0374 =====================
    // TC_NO_0374 = Verify edit action opens Edit User form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0374: Verify edit action opens Edit User form', async ({ userManagementPage }) => {
        await step('Open the first row\'s Edit form', async () => {
            const editButtons = userManagementPage.getEditButtons();
            await expect(editButtons.first()).toBeVisible();
            await editButtons.first().click();
            await userManagementPage.waitForCreateUserFormContent(25000);
        });

        await step('Verify the Edit User form fields render', async () => {
            await expect(userManagementPage.editUserFormHeading).toBeVisible();
            await expect(userManagementPage.editUserFormSubtitle).toBeVisible();
            await expect(userManagementPage.firstNameInput).toBeVisible();
            await expect(userManagementPage.lastNameInput).toBeVisible();
            await expect(userManagementPage.usernameInput).toBeVisible();
            await expect(userManagementPage.usernameReadonlyHint).toBeVisible();
            await expect(userManagementPage.formSaveChangesButton).toBeVisible();
        });

        // Confirmed live 2026-08-18: "Basic Information" / "Hotel Access" / "Module Access"
        // section headings don't render on EITHER the Edit or Create form — checked both. Their
        // locators never matched anything real to begin with; removed from the page object
        // entirely rather than left as dead code nothing could ever assert against.
    });

    // ========== TC_NO_0375 =====================
    // TC_NO_0375 = Verify Create User and Cancel returns to User Management listing
    // Priority   = Medium
    // =========================================
    test('TC_NO_0375: Verify Create User and Cancel returns to User Management listing', async ({ page, userManagementPage }) => {
        await step('Open the Create User form', async () => {
            await expect(userManagementPage.addUserButton).toBeVisible();
            await userManagementPage.addUserButton.click();
            await userManagementPage.waitForCreateUserFormContent(25000);

            await expect(userManagementPage.createUserFormHeading).toBeVisible();
            await expect(userManagementPage.roleCombobox).toBeVisible();
            await expect(userManagementPage.firstNameInput).toBeVisible();
            await expect(userManagementPage.formCreateUserButton).toBeVisible();
        });

        await step('Cancel and verify the listing is shown again', async () => {
            await userManagementPage.formCancelButton.click();
            await expect(userManagementPage.pageHeading).toBeVisible();
            await expect(page).toHaveURL(/\/backoffice\/users/);
        });
    });

    // ========== TC_NO_0376 =====================
    // TC_NO_0376 = Verify Create User submits successfully with valid details
    // Priority   = High
    // =========================================
    test('TC_NO_0376: Verify Create User submits successfully with valid details', async ({ page, userManagementPage }) => {
        await expect(userManagementPage.addUserButton).toBeVisible();

        const testUser = await getCreateUserDataFromFakeNameGenerator(page.context());
        console.log(`[TC_NO_0376] Using user data: username=${testUser.username}, email=${testUser.email}`);

        await step('Fill and submit the Create User form', async () => {
            await userManagementPage.addUserButton.click();
            await userManagementPage.waitForCreateUserFormContent(25000);

            await userManagementPage.selectComboboxOption(userManagementPage.roleCombobox, 'Support');
            await userManagementPage.firstNameInput.fill(testUser.firstName);
            await userManagementPage.lastNameInput.fill(testUser.lastName);
            await userManagementPage.emailInput.fill(testUser.email);

            // Confirmed live 2026-08-18: Username is always auto-generated from First+Last Name
            // (pattern "firstname.lastname", lowercased) as soon as both fields are filled — no
            // manual fill ever needed. Asserted directly instead of the old fill-if-empty branch.
            await expect(userManagementPage.usernameInput).not.toHaveValue('');

            const createHotelAccess = userManagementPage.getModuleAccessCheckbox('Create Hotel');
            const manageHotelAccess = userManagementPage.getModuleAccessCheckbox('Manage Hotel');
            await expect(createHotelAccess).toBeVisible();
            await createHotelAccess.check();
            await expect(manageHotelAccess).toBeVisible();
            await manageHotelAccess.check();

            await userManagementPage.formCreateUserButton.click();
        });

        await step('Verify the new user appears in the listing', async () => {
            await expect(page).toHaveURL(/\/backoffice\/users/, { timeout: 20000 });
            await userManagementPage.waitForListContent(25000);

            await userManagementPage.searchUser(testUser.email);
            await expect(userManagementPage.getRowByText(testUser.email)).toBeVisible();
        });
    });

    // ========== TC_NO_0377 =====================
    // TC_NO_0377 = Verify Edit User saves updated first name and persists the change
    // Priority   = High
    // =========================================
    test('TC_NO_0377: Verify Edit User saves updated first name and persists the change', async ({ page, userManagementPage }) => {
        await userManagementPage.waitForListContent(25000);

        const updatedFirstName = `QA${Date.now().toString().slice(-6)}`;
        let originalFirstName = '';

        await step('Edit the first user\'s first name and save', async () => {
            const editButtons = userManagementPage.getEditButtons();
            await expect(editButtons.first()).toBeVisible();
            await editButtons.first().click();
            await userManagementPage.waitForCreateUserFormContent(25000);
            await expect(userManagementPage.editUserFormHeading).toBeVisible();

            originalFirstName = (await userManagementPage.firstNameInput.inputValue()).trim();

            await userManagementPage.firstNameInput.fill(updatedFirstName);
            await userManagementPage.formSaveChangesButton.click();

            // Saving returns to the listing. The previous version slept 1500ms and then accepted
            // EITHER outcome (still on the form, or back on the list) — so a save that silently
            // failed and left the form open still passed.
            await expect(page).toHaveURL(/\/backoffice\/users/, { timeout: 20000 });
        });

        await step('Re-open the user and verify the new name persisted', async () => {
            await userManagementPage.waitForListContent(25000);
            // Confirmed live 2026-08-18: this search does NOT filter by username at all (only
            // name/email) — searching by the captured username here returned zero rows, which
            // was the actual cause of this step's "element(s) not found" failures. updatedFirstName
            // is unique (embeds a timestamp) and confirmed searchable; search by that instead.
            await userManagementPage.searchUser(updatedFirstName);

            const filteredEditButtons = userManagementPage.getEditButtons();
            await expect(filteredEditButtons.first()).toBeVisible();
            await filteredEditButtons.first().click();
            await userManagementPage.waitForCreateUserFormContent(25000);

            await expect(userManagementPage.editUserFormHeading).toBeVisible();
            await expect(userManagementPage.firstNameInput).toHaveValue(updatedFirstName);
        });

        await step('Restore the original first name', async () => {
            await userManagementPage.firstNameInput.fill(originalFirstName);
            await userManagementPage.formSaveChangesButton.click();
            await expect(page).toHaveURL(/\/backoffice\/users/, { timeout: 20000 });
        });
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
    test('TC_NO_0611: Verify Deactivate then Reactivate actually toggles a user\'s status', async ({ page, userManagementPage }) => {
        test.setTimeout(90000);
        await expect(userManagementPage.addUserButton).toBeVisible();

        const testUser = await getCreateUserDataFromFakeNameGenerator(page.context());

        await step('Create a dedicated test user', async () => {
            await userManagementPage.addUserButton.click();
            await userManagementPage.waitForCreateUserFormContent(25000);
            await userManagementPage.selectComboboxOption(userManagementPage.roleCombobox, 'Support');
            await userManagementPage.firstNameInput.fill(testUser.firstName);
            await userManagementPage.lastNameInput.fill(testUser.lastName);
            await userManagementPage.emailInput.fill(testUser.email);
            // Username auto-generates from First+Last Name — see TC_NO_0376's comment.
            await expect(userManagementPage.usernameInput).not.toHaveValue('');
            await userManagementPage.formCreateUserButton.click();
            await expect(page).toHaveURL(/\/backoffice\/users/, { timeout: 20000 });
            await userManagementPage.waitForListContent(25000);
        });

        await step('Deactivate the test user with a reason and verify status becomes Inactive', async () => {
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

        await step('Reactivate the test user and verify status returns to Active', async () => {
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
