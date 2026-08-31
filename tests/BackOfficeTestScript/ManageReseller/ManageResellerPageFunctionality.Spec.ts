import { test, expect } from '../shared/fixtures';
import { ManageResellerPage } from '../../../pages/BackOfficePages/ManageReseller/ManageResellerPage';
import { fillPartnerForm, submitDeactivateReason, submitReactivateReason } from '../shared/partner-form-test-utils';
import { step } from '../../shared/step-logger';
import { expectStillVisibleAfterSettle } from '../../../pages/shared/wait-utils';

test.describe('Manage Reseller Page', () => {

test.describe('Manage Reseller - Functional Tests', () => {

    // ========== TC_NO_0169 =====================
    // TC_NO_0169 = Verify searching for an existing reseller returns results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0169: Verify searching for an existing reseller returns results', async ({ manageResellerPage }) => {
        await step('Search for a known reseller term', async () => {
            await expect(manageResellerPage.searchInput).toBeVisible();
            await manageResellerPage.searchReseller('reseller');
        });

        await step('Verify at least one matching reseller is listed', async () => {
            // "results OR a no-results message" is satisfied by any rendered page — including a
            // search that found nothing, which is the opposite of what this test claims to check.
            await expect(manageResellerPage.getTableRows().first()).toBeVisible();
        });
    });

    // ========== TC_NO_0170 =====================
    // TC_NO_0170 = Verify searching for a non-existent reseller shows no results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0170: Verify searching for a non-existent reseller shows no results', async ({ manageResellerPage }) => {
        const missingReseller = 'xyznonexistentreseller99999';

        await step('Search for a non-existent reseller', async () => {
            await expect(manageResellerPage.searchInput).toBeVisible();
            await manageResellerPage.searchReseller(missingReseller);
        });

        await step('Verify no row matches the searched term', async () => {
            await expect(manageResellerPage.getRowByText(missingReseller)).toHaveCount(0);
        });
    });

    // ========== TC_NO_0380 =====================
    // TC_NO_0380 = Verify Create Reseller flow saves a new reseller
    // Priority   = High
    // =========================================
    test('TC_NO_0380: Verify Create Reseller flow saves a new reseller', async ({ page, manageResellerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        const data = {
            businessName: `QA Reseller ${stamp}`,
            contactName: `QA Contact ${stamp}`,
            email: `qa.reseller.${stamp}@examplemail.test`,
            phone: '+91 7698427080',
            website: 'https://example-reseller.test',
            fullAddress: '123 QA Street, Ujjain',
            state: 'Madhya Pradesh',
            zipCode: '456010',
            commission: '10',
            country: 'India',
        };

        await expect(manageResellerPage.addResellerButton).toBeVisible();
        await manageResellerPage.addResellerButton.click();
        await manageResellerPage.waitForFormContent(25000);
        await expect(manageResellerPage.createFormHeading).toBeVisible();
        await fillPartnerForm(manageResellerPage, data);
        await manageResellerPage.commissionInput.fill(data.commission);
        await manageResellerPage.createResellerButton.click();

        // Submitting returns to the listing. Previously this slept 1800ms then navigated back
        // manually if it hadn't — hiding a create that silently failed and left the form open.
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/, { timeout: 20000 });
        await manageResellerPage.waitForListContent(25000);

        await manageResellerPage.searchReseller(data.businessName);
        // The record must actually exist. Accepting "a success toast appeared" as an alternative
        // meant a toast with nothing persisted behind it still passed.
        await expect(manageResellerPage.getRowByText(data.businessName)).toBeVisible();
    });

    // ========== TC_NO_0381 =====================
    // TC_NO_0381 = Verify Edit Reseller updates contact name successfully
    // Priority   = High
    // =========================================
    test('TC_NO_0381: Verify Edit Reseller updates contact name successfully', async ({ page, manageResellerPage }) => {
        await manageResellerPage.waitForListContent(25000);

        const updatedContact = `QA Edited ${Date.now().toString().slice(-4)}`;
        let originalContact = '';

        await step('Edit the first reseller\'s contact name and save', async () => {
            const editButtons = manageResellerPage.getEditButtons();
            await expect(editButtons.first()).toBeVisible();
            await editButtons.first().click();
            await manageResellerPage.waitForFormContent(25000);
            await expect(manageResellerPage.editFormHeading).toBeVisible();

            originalContact = (await manageResellerPage.contactNameInput.inputValue()).trim();
            await manageResellerPage.contactNameInput.fill(updatedContact);
            await manageResellerPage.saveChangesButton.click();
            await expect(page).toHaveURL(/\/backoffice\/manage-resellers/, { timeout: 20000 });
        });

        await step('Verify the edited contact name persisted', async () => {
            await manageResellerPage.waitForListContent(25000);
            const editButtons = manageResellerPage.getEditButtons();
            await expect(editButtons.first()).toBeVisible();
            await editButtons.first().click();
            await manageResellerPage.waitForFormContent(20000);
            // The previous version's only assertion here was `expect(hasToast || true)` — literally
            // `expect(true)`. Nothing about the edit was ever verified.
            await expect(manageResellerPage.contactNameInput).toHaveValue(updatedContact);
        });

        await step('Restore the original contact name', async () => {
            await manageResellerPage.contactNameInput.fill(originalContact);
            await manageResellerPage.saveChangesButton.click();
            await expect(page).toHaveURL(/\/backoffice\/manage-resellers/, { timeout: 20000 });
        });
    });

    // ========== TC_NO_0382 =====================
    // TC_NO_0382 = Verify Deactivate action marks reseller as inactive
    // Priority   = High
    // =========================================
    test('TC_NO_0382: Verify Deactivate action marks reseller as inactive', async ({ page, manageResellerPage }) => {
        await manageResellerPage.waitForListContent(25000);

        const targetRow = page.locator('table tbody tr').filter({
            has: page.getByRole('button', { name: /^Deactivate$/i }).first(),
        }).first();
        await expect(targetRow).toBeVisible();

        const targetBusinessName = (await targetRow.locator('td').first().innerText()).trim();
        expect(targetBusinessName).not.toBe('');

        await step(`Deactivate "${targetBusinessName}"`, async () => {
            await targetRow.getByRole('button', { name: /^Deactivate$/i }).first().click();
            await submitDeactivateReason(page);
            await manageResellerPage.waitForListContent(15000);
        });

        await step('Verify that specific reseller is now Inactive', async () => {
            // Previously this re-read the table's FIRST row, whichever record that now was, rather
            // than the row it had just acted on — so an unrelated already-inactive reseller
            // sorting to the top made this pass without the target having changed.
            await manageResellerPage.searchReseller(targetBusinessName);
            const rowAfter = manageResellerPage.getRowByText(targetBusinessName);
            await expect(rowAfter.getByRole('button', { name: /^Reactivate$/i }).first()).toBeVisible();
        });
    });

    // ========== TC_NO_0383 =====================
    // TC_NO_0383 = Verify Reactivate action restores reseller to active state
    // Priority   = High
    // =========================================
    test('TC_NO_0383: Verify Reactivate action restores reseller to active state', async ({ page, manageResellerPage }) => {
        await manageResellerPage.waitForListContent(25000);

        const targetRow = page.locator('table tbody tr').filter({
            has: page.getByRole('button', { name: /^Reactivate$/i }).first(),
        }).first();
        await expect(targetRow).toBeVisible();

        const targetBusinessName = (await targetRow.locator('td').first().innerText()).trim();
        expect(targetBusinessName).not.toBe('');

        await step(`Reactivate "${targetBusinessName}"`, async () => {
            await targetRow.getByRole('button', { name: /^Reactivate$/i }).first().click();
            await submitReactivateReason(page);
            await manageResellerPage.waitForListContent(15000);
        });

        await step('Verify that specific reseller is Active again', async () => {
            await manageResellerPage.searchReseller(targetBusinessName);
            const rowAfter = manageResellerPage.getRowByText(targetBusinessName);
            await expect(rowAfter.getByRole('button', { name: /^Deactivate$/i }).first()).toBeVisible();
        });
    });

    // ========== TC_NO_0555 / TC_NO_0556 / TC_NO_0557 =====================
    // Deactivate/Reactivate reason modal state — mirrors the Manage Hotels coverage.
    // Uses two dedicated shared test resellers (business names below) that exist
    // specifically for exercising this destructive flow — both are restored to Active
    // before finishing, same contract as the shared credential accounts.
    // =========================================
    test.describe.serial('Manage Reseller - Deactivate/Reactivate Reason State', () => {
        const RESELLER_A = 'QA Reseller 570160';
        const RESELLER_B = 'QA Reseller 323304';

        // Restores a reseller to Active, VERIFYING it actually took and retrying if not.
        // A single reactivate can silently not persist (the stale-reason carryover bug this
        // block documents can leave the Confirm click in a bad state), which would otherwise
        // leave these shared resellers stuck Inactive for the rest of the suite.
        // Waits for the search-filtered row to finish rendering before its state is read.
        // searchReseller only waits a fixed 2s; under a slow search the row isn't rendered yet and an
        // instant isVisible() read returns false for BOTH buttons — which would make the early-return
        // below wrongly conclude "already Active" and skip reactivating a genuinely Inactive reseller.
        // Every loaded row shows exactly one of Deactivate/Reactivate, so wait for one to appear.
        async function searchAndSettle(manageResellerPage: ManageResellerPage, name: string) {
            await manageResellerPage.searchReseller(name);
            const row = manageResellerPage.getRowByText(name);
            await expect(
                row.getByRole('button', { name: /^(Deactivate|Reactivate)$/i })
            ).toBeVisible({ timeout: 15000 });
            return row;
        }

        async function ensureActive(manageResellerPage: ManageResellerPage, name: string) {
            for (let attempt = 0; attempt < 4; attempt++) {
                const row = await searchAndSettle(manageResellerPage, name);
                if (await manageResellerPage.getRowDeactivateButton(row).isVisible().catch(() => false)) {
                    return; // already Active
                }
                await manageResellerPage.getRowReactivateButton(row).click();
                await manageResellerPage.selectAnyReasonAndConfirm('reactivate');
            }
            const row = await searchAndSettle(manageResellerPage, name);
            await expect(manageResellerPage.getRowDeactivateButton(row)).toBeVisible();
        }

        test.beforeEach(async ({ manageResellerPage }) => {
            await step('Ensure both test resellers start Active', async () => {
                await ensureActive(manageResellerPage, RESELLER_A);
                await ensureActive(manageResellerPage, RESELLER_B);
            });
        });

        test.afterEach(async ({ manageResellerPage }) => {
            await step('Restore both test resellers to Active', async () => {
                await ensureActive(manageResellerPage, RESELLER_A);
                await ensureActive(manageResellerPage, RESELLER_B);
            });
        });

        // NOTE ON ORDER: this is a describe.serial block, so the first failing test skips every test
        // after it. The two carryover tests (TC_NO_0555 / TC_NO_0557) currently fail by design — they
        // flag a real product bug — so they are deliberately placed LAST, letting all the passing
        // tests report their result first.

        // TC_NO_0556 = Verify selecting a reason and clicking "Confirm Deactivation" successfully deactivates the reseller
        // Priority   = High
        // =========================================
        test('TC_NO_0556: Verify selecting a reason and clicking "Confirm Deactivation" successfully deactivates the reseller', async ({ manageResellerPage }) => {
            await step(`Open the Deactivate modal for reseller "${RESELLER_A}"`, async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                const row = manageResellerPage.getRowByText(RESELLER_A);
                await manageResellerPage.getRowDeactivateButton(row).click();
                await expect(manageResellerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Select a reason and click Confirm Deactivation', async () => {
                await manageResellerPage.selectAnyReasonAndConfirm('deactivate');
            });

            await step('Verify the reseller is now Inactive (its row shows Reactivate instead of Deactivate)', async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                const row = manageResellerPage.getRowByText(RESELLER_A);
                await expect(manageResellerPage.getRowReactivateButton(row)).toBeVisible();
                await expect(manageResellerPage.getRowDeactivateButton(row)).toHaveCount(0);
            });
        });

        // TC_NO_0562 = Verify selecting "Other" requires a specific reason and deactivates the reseller
        // Priority   = High
        // Choosing "Other" reveals a required "Please specify" textarea; the automation fills it with
        // "Testing Purpose" (only for the "Other" option) before confirming, and the reseller deactivates.
        test('TC_NO_0562: Verify selecting "Other" reason with a specified note deactivates the reseller', async ({ manageResellerPage }) => {
            await step(`Open the Deactivate modal for reseller "${RESELLER_A}"`, async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                const row = manageResellerPage.getRowByText(RESELLER_A);
                await manageResellerPage.getRowDeactivateButton(row).click();
                await expect(manageResellerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Select "Other", provide the required specific reason, and Confirm Deactivation', async () => {
                await manageResellerPage.selectReasonAndConfirm('deactivate', 'Other');
            });

            await step('Verify the reseller is now Inactive', async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                const row = manageResellerPage.getRowByText(RESELLER_A);
                await expect(manageResellerPage.getRowReactivateButton(row)).toBeVisible();
                await expect(manageResellerPage.getRowDeactivateButton(row)).toHaveCount(0);
            });
        });

        // TC_NO_0569 = Verify Confirm Deactivation is rejected when no reason is selected
        // Priority   = High
        test('TC_NO_0569: Verify Confirm Deactivation is rejected when no reason is selected', async ({ page, manageResellerPage }) => {
            await step(`Open the Deactivate modal for reseller "${RESELLER_A}"`, async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                await manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A)).click();
                await expect(manageResellerPage.getDeactivateDialogHeading()).toBeVisible();
                await expect(manageResellerPage.getDeactivateReasonCombobox()).toHaveText(/Select reason for deactivation/i);
            });

            await step('Click Confirm Deactivation without picking a reason and verify it is rejected', async () => {
                await manageResellerPage.getConfirmDeactivationButton().click();
                await expectStillVisibleAfterSettle(manageResellerPage.getDeactivateDialogHeading());
            });

            await step('Dismiss the modal and verify the reseller is still Active', async () => {
                await manageResellerPage.getDialogCancelButton().click();
                await manageResellerPage.searchReseller(RESELLER_A);
                await expect(manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A))).toBeVisible();
            });
        });

        // TC_NO_0570 = Verify Confirm Deactivation is rejected when "Other" is chosen but no note is typed
        // Priority   = High
        test('TC_NO_0570: Verify Confirm Deactivation is rejected when "Other" is chosen without a specified note', async ({ page, manageResellerPage }) => {
            await step(`Open the Deactivate modal for reseller "${RESELLER_A}" and choose "Other"`, async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                await manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A)).click();
                await expect(manageResellerPage.getDeactivateDialogHeading()).toBeVisible();
                await manageResellerPage.getDeactivateReasonCombobox().click();
                await page.locator('[role="option"]').first().waitFor({ state: 'visible' });
                await manageResellerPage.getReasonOption(/^Other$/i).click();
                await expect(manageResellerPage.getSpecifyReasonInput()).toBeVisible();
            });

            await step('Leave the specify field empty, click Confirm Deactivation, and verify it is rejected', async () => {
                await expect(manageResellerPage.getSpecifyReasonInput()).toHaveValue('');
                await manageResellerPage.getConfirmDeactivationButton().click();
                await expectStillVisibleAfterSettle(manageResellerPage.getDeactivateDialogHeading());
            });

            await step('Dismiss the modal and verify the reseller is still Active', async () => {
                await manageResellerPage.getDialogCancelButton().click();
                await manageResellerPage.searchReseller(RESELLER_A);
                await expect(manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A))).toBeVisible();
            });
        });

        // TC_NO_0571 = Verify Cancel dismisses the Deactivate modal without changing the reseller
        // Priority   = Medium
        test('TC_NO_0571: Verify Cancel closes the Deactivate modal and leaves the reseller Active', async ({ manageResellerPage }) => {
            await step(`Open the Deactivate modal for reseller "${RESELLER_A}" and pick a reason`, async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                await manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A)).click();
                await expect(manageResellerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Click Cancel and verify the modal closes', async () => {
                await manageResellerPage.getDialogCancelButton().click();
                await expect(manageResellerPage.getDialog()).toHaveCount(0);
            });

            await step('Verify the reseller is still Active', async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                await expect(manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A))).toBeVisible();
            });
        });

        // TC_NO_0572 = Verify the Close (X) control dismisses the Deactivate modal without changing the reseller
        // Priority   = Medium
        test('TC_NO_0572: Verify the Close (X) control closes the Deactivate modal and leaves the reseller Active', async ({ manageResellerPage }) => {
            await step(`Open the Deactivate modal for reseller "${RESELLER_A}"`, async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                await manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A)).click();
                await expect(manageResellerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Click the Close (X) control and verify the modal closes', async () => {
                await manageResellerPage.getDialogCloseButton().click();
                await expect(manageResellerPage.getDialog()).toHaveCount(0);
            });

            await step('Verify the reseller is still Active', async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                await expect(manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A))).toBeVisible();
            });
        });

        // TC_NO_0573 = Verify the reason resets when the SAME reseller's modal is reopened after Cancel
        // Priority   = High
        test('TC_NO_0573: Verify the deactivation reason resets when the same reseller\'s modal is reopened after Cancel', async ({ page, manageResellerPage }) => {
            let pickedReason = '';

            await step(`Open reseller "${RESELLER_A}"'s Deactivate modal, pick a reason, then Cancel`, async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                await manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A)).click();
                await manageResellerPage.getDeactivateReasonCombobox().click();
                await page.locator('[role="option"]').first().waitFor({ state: 'visible' });
                const option = page.locator('[role="option"]').first();
                pickedReason = (await option.innerText()).trim();
                await option.click();
                await expect(manageResellerPage.getDeactivateReasonCombobox()).toHaveText(pickedReason);
                await manageResellerPage.getDialogCancelButton().click();
                await expect(manageResellerPage.getDialog()).toHaveCount(0);
            });

            await step('Reopen the same reseller\'s Deactivate modal and verify the reason is back to the placeholder', async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                await manageResellerPage.getRowDeactivateButton(manageResellerPage.getRowByText(RESELLER_A)).click();
                const reasonText = (await manageResellerPage.getDeactivateReasonCombobox().innerText()).trim();
                await manageResellerPage.getDialogCancelButton().click();

                expect(reasonText).not.toBe(pickedReason);
                expect(reasonText).toMatch(/Select reason for deactivation/i);
            });
        });

        // ---- Known-failing carryover tests, kept LAST (see NOTE ON ORDER above) ----

        // TC_NO_0555 = Verify deactivation reason does not carry over to the next reseller's deactivate modal
        // Priority   = High
        // This test FAILS (red) whenever the reason selected for one reseller is still pre-filled in the
        // next reseller's Deactivate modal instead of resetting to the placeholder — actively flagging the
        // carryover bug as a defect. Same defect as Manage Hotels TC_NO_0552; confirmed live 2026-07-23.
        // Goes green once the product resets the field correctly.
        test('TC_NO_0555: Verify deactivation reason does not carry over to the next reseller\'s deactivate modal', async ({ manageResellerPage }) => {
            let pickedReason = '';

            await step(`Deactivate reseller "${RESELLER_A}", selecting an arbitrary reason`, async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                const row = manageResellerPage.getRowByText(RESELLER_A);
                await manageResellerPage.getRowDeactivateButton(row).click();
                pickedReason = await manageResellerPage.selectAnyReasonAndConfirm('deactivate');
            });

            await step(`Open the deactivate modal for "${RESELLER_B}" and verify "${RESELLER_A}"'s reason is not auto-filled`, async () => {
                await manageResellerPage.searchReseller(RESELLER_B);
                const row = manageResellerPage.getRowByText(RESELLER_B);
                await manageResellerPage.getRowDeactivateButton(row).click();

                const reasonText = (await manageResellerPage.getDeactivateReasonCombobox().innerText()).trim();
                await manageResellerPage.getDialogCancelButton().click();

                expect(reasonText).not.toBe(pickedReason);
                expect(reasonText).toMatch(/Select reason for deactivation/i);
            });
        });

        // TC_NO_0557 = Verify reactivation reason does not carry over to the next reseller's reactivate modal
        // Priority   = High
        // Same as TC_NO_0555 but on the Reactivate modal: FAILS (red) whenever the previous reseller's
        // reactivation reason is still pre-filled in the next reseller's Reactivate modal. Goes green once fixed.
        test('TC_NO_0557: Verify reactivation reason does not carry over to the next reseller\'s reactivate modal', async ({ manageResellerPage }) => {
            let pickedReason = '';

            await step('Deactivate both test resellers so their Reactivate modal can be exercised', async () => {
                for (const name of [RESELLER_A, RESELLER_B]) {
                    await manageResellerPage.searchReseller(name);
                    const row = manageResellerPage.getRowByText(name);
                    await manageResellerPage.getRowDeactivateButton(row).click();
                    await manageResellerPage.selectAnyReasonAndConfirm('deactivate');
                }
            });

            await step(`Reactivate reseller "${RESELLER_A}", selecting an arbitrary reason`, async () => {
                await manageResellerPage.searchReseller(RESELLER_A);
                const row = manageResellerPage.getRowByText(RESELLER_A);
                await manageResellerPage.getRowReactivateButton(row).click();
                pickedReason = await manageResellerPage.selectAnyReasonAndConfirm('reactivate');
            });

            await step(`Open the reactivate modal for "${RESELLER_B}" and verify "${RESELLER_A}"'s reason is not auto-filled`, async () => {
                await manageResellerPage.searchReseller(RESELLER_B);
                const row = manageResellerPage.getRowByText(RESELLER_B);
                await manageResellerPage.getRowReactivateButton(row).click();

                const reasonText = (await manageResellerPage.getReactivateReasonCombobox().innerText()).trim();
                await manageResellerPage.getDialogCancelButton().click();

                expect(reasonText).not.toBe(pickedReason);
                expect(reasonText).toMatch(/Select reason for reactivation/i);
            });
        });
    });
});

});
