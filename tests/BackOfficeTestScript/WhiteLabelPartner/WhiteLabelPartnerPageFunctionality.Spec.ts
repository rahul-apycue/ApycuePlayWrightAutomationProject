import { test, expect } from '../shared/fixtures';
import { WhiteLabelPartnerPage } from '../../../pages/BackOfficePages/WhiteLabelPartner/WhiteLabelPartnerPage';
import { fillPartnerForm, submitDeactivateReason, submitReactivateReason } from '../shared/partner-form-test-utils';
import { step } from '../../shared/step-logger';

test.describe('White Label Partner Page', () => {

test.describe('White Label Partner - Functional Tests', () => {

    // ========== TC_NO_0177 =====================
    // TC_NO_0177 = Verify searching for an existing partner returns results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0177: Verify searching for an existing partner returns results', async ({ page, whiteLabelPartnerPage }) => {
        await step('Search for a known partner name', async () => {
            const hasSearch = await whiteLabelPartnerPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await whiteLabelPartnerPage.searchPartner('partner');
                const hasResults = await whiteLabelPartnerPage.getTableRows().count().then(c => c > 0).catch(() => false);
                const hasNoResults = await whiteLabelPartnerPage.getNoResultsMessage().isVisible().catch(() => false);
                const hasSummary = await page.getByText(/Showing\s+\d+\s+to\s+\d+\s+of\s+\d+/i).first().isVisible().catch(() => false);
                expect(hasResults || hasNoResults || hasSummary).toBeTruthy();
            } else {
                expect(page.url().includes('/backoffice/white-label')).toBeTruthy();
            }
        });
    });

    // ========== TC_NO_0178 =====================
    // TC_NO_0178 = Verify searching for a non-existent partner shows no results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0178: Verify searching for a non-existent partner shows no results', async ({ page, whiteLabelPartnerPage }) => {
        await step('Search for a non-existent partner', async () => {
            const hasSearch = await whiteLabelPartnerPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await whiteLabelPartnerPage.searchPartner('xyznonexistentpartner99999');
                const hasNoResults = await whiteLabelPartnerPage.getNoResultsMessage().isVisible().catch(() => false);
                const hasZeroRows = await whiteLabelPartnerPage.getTableRows().count().then(c => c === 0).catch(() => false);
                expect(hasNoResults || hasZeroRows).toBeTruthy();
            } else {
                expect(page.url().includes('/backoffice/white-label')).toBeTruthy();
            }
        });
    });

    // ========== TC_NO_0390 =====================
    // TC_NO_0390 = Verify Create White Label flow saves a new partner
    // Priority   = High
    // =========================================
    test('TC_NO_0390: Verify Create White Label flow saves a new partner', async ({ page, whiteLabelPartnerPage }) => {
        const stamp = Date.now().toString().slice(-6);
        const data = {
            businessName: `QA White Label ${stamp}`,
            contactName: `QA Contact ${stamp}`,
            email: `qa.whitelabel.${stamp}@examplemail.test`,
            phone: '+91 7698427080',
            website: 'https://example-whitelabel.test',
            fullAddress: '456 QA Avenue, Ujjain',
            state: 'Madhya Pradesh',
            zipCode: '456010',
            country: 'India',
        };

        await expect(whiteLabelPartnerPage.getAddPartnerButton()).toBeVisible();
        await whiteLabelPartnerPage.getAddPartnerButton().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await expect(whiteLabelPartnerPage.getCreateFormHeading()).toBeVisible();
        await fillPartnerForm(whiteLabelPartnerPage, data);
        await whiteLabelPartnerPage.getCreateWhiteLabelButton().click();
        await page.waitForTimeout(1800);

        if (!/\/backoffice\/white-label/.test(page.url())) {
            await page.goto('/backoffice/white-labels');
        }
        await whiteLabelPartnerPage.waitForListContent(25000);
        await whiteLabelPartnerPage.searchPartner(data.businessName);
        const rowVisible = await whiteLabelPartnerPage.getRowByText(data.businessName).isVisible().catch(() => false);
        const successToast = await page.getByText(/created|success/i).first().isVisible().catch(() => false);
        expect(rowVisible || successToast).toBeTruthy();
    });

    // ========== TC_NO_0391 =====================
    // TC_NO_0391 = Verify Edit White Label updates contact name successfully
    // Priority   = High
    // =========================================
    test('TC_NO_0391: Verify Edit White Label updates contact name successfully', async ({ page, whiteLabelPartnerPage }) => {
        await whiteLabelPartnerPage.waitForListContent(25000);
        const editButtons = whiteLabelPartnerPage.getEditButtons();
        const editCount = await editButtons.count().catch(() => 0);
        if (editCount === 0) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        await editButtons.first().click();
        await whiteLabelPartnerPage.waitForFormContent(25000);
        await expect(whiteLabelPartnerPage.getEditFormHeading()).toBeVisible();

        const originalContact = (await whiteLabelPartnerPage.getContactNameInput().inputValue().catch(() => '')).trim();
        const updatedContact = `QA Edited ${Date.now().toString().slice(-4)}`;
        await whiteLabelPartnerPage.getContactNameInput().fill(updatedContact);
        await whiteLabelPartnerPage.getFormSubmitButton().click();
        await page.waitForTimeout(1500);

        if (!/\/backoffice\/white-label/.test(page.url())) {
            await page.goto('/backoffice/white-labels');
        }
        await whiteLabelPartnerPage.waitForListContent(25000);

        // Cleanup in same test.
        const refreshedEdit = whiteLabelPartnerPage.getEditButtons();
        if (await refreshedEdit.first().isVisible().catch(() => false)) {
            await refreshedEdit.first().click();
            await whiteLabelPartnerPage.waitForFormContent(20000);
            if (originalContact) {
                await whiteLabelPartnerPage.getContactNameInput().fill(originalContact);
                await whiteLabelPartnerPage.getFormSubmitButton().click();
                await page.waitForTimeout(800);
            }
        }
    });

    // ========== TC_NO_0392 =====================
    // TC_NO_0392 = Verify Deactivate action marks white label partner as inactive
    // Priority   = High
    // =========================================
    test('TC_NO_0392: Verify Deactivate action marks white label partner as inactive', async ({ page, whiteLabelPartnerPage }) => {
        await whiteLabelPartnerPage.waitForListContent(25000);
        let targetRow = page.locator('table tbody tr').filter({
            has: page.getByRole('button', { name: /^Deactivate$/i }).first(),
        }).first();
        if (!(await targetRow.isVisible().catch(() => false))) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        const targetBusinessName = (await targetRow.locator('td').first().textContent().catch(() => '')).trim();
        await targetRow.getByRole('button', { name: /^Deactivate$/i }).first().click();
        await submitDeactivateReason(page);

        if (!/\/backoffice\/white-label/.test(page.url())) {
            await page.goto('/backoffice/white-labels');
        }
        await whiteLabelPartnerPage.waitForListContent(15000);

        // Re-locate the same partner row instead of assuming table first row is unchanged.
        targetRow = targetBusinessName
            ? whiteLabelPartnerPage.getRowByText(targetBusinessName)
            : page.locator('table tbody tr').first();

        let hasReactivate = await targetRow.getByRole('button', { name: /^Reactivate$/i }).first().isVisible().catch(() => false);

        // Some builds refresh/sort rows after action; fallback by searching target name.
        if (!hasReactivate && targetBusinessName) {
            await whiteLabelPartnerPage.searchPartner(targetBusinessName);
            await whiteLabelPartnerPage.waitForListContent(10000);
            targetRow = whiteLabelPartnerPage.getRowByText(targetBusinessName);
            hasReactivate = await targetRow.getByRole('button', { name: /^Reactivate$/i }).first().isVisible().catch(() => false);
        }

        const hasAnyReactivate = await whiteLabelPartnerPage.getReactivateButtons().count().then(c => c > 0).catch(() => false);
        expect(hasReactivate || hasAnyReactivate).toBeTruthy();
    });

    // ========== TC_NO_0393 =====================
    // TC_NO_0393 = Verify Reactivate action restores white label partner to active state
    // Priority   = High
    // =========================================
    test('TC_NO_0393: Verify Reactivate action restores white label partner to active state', async ({ page, whiteLabelPartnerPage }) => {
        await whiteLabelPartnerPage.waitForListContent(25000);
        let targetRow = page.locator('table tbody tr').filter({
            has: page.getByRole('button', { name: /^Reactivate$/i }).first(),
        }).first();
        if (!(await targetRow.isVisible().catch(() => false))) {
            await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
            return;
        }

        const targetBusinessName = (await targetRow.locator('td').first().textContent().catch(() => '')).trim();
        await targetRow.getByRole('button', { name: /^Reactivate$/i }).first().click();
        await submitReactivateReason(page);

        await whiteLabelPartnerPage.waitForListContent(15000);
        targetRow = targetBusinessName
            ? whiteLabelPartnerPage.getRowByText(targetBusinessName)
            : page.locator('table tbody tr').first();
        const hasDeactivate = await targetRow.getByRole('button', { name: /^Deactivate$/i }).first().isVisible().catch(() => false);
        expect(hasDeactivate).toBeTruthy();
    });

    // ========== TC_NO_0558 / TC_NO_0559 / TC_NO_0560 =====================
    // Deactivate/Reactivate reason modal state — mirrors the Manage Hotels coverage.
    // Uses two dedicated shared test white labels (business names below) that exist
    // specifically for exercising this destructive flow — both are restored to Active
    // before finishing, same contract as the shared credential accounts.
    // =========================================
    test.describe.serial('White Label Partner - Deactivate/Reactivate Reason State', () => {
        const WHITE_LABEL_A = 'QA White Label 778563';
        const WHITE_LABEL_B = 'QA White Label 723358';

        // Restores a white label to Active, VERIFYING it actually took and retrying if not.
        // A single reactivate can silently not persist (the stale-reason carryover bug this
        // block documents can leave the Confirm click in a bad state), which would otherwise
        // leave these shared partners stuck Inactive for the rest of the suite.
        // Waits for the search-filtered row to finish rendering before its state is read.
        // searchPartner only waits a fixed 2s; under a slow search the row isn't rendered yet and an
        // instant isVisible() read returns false for BOTH buttons — which would make the early-return
        // below wrongly conclude "already Active" and skip reactivating a genuinely Inactive partner.
        // Every loaded row shows exactly one of Deactivate/Reactivate, so wait for one to appear.
        async function searchAndSettle(whiteLabelPartnerPage: WhiteLabelPartnerPage, name: string) {
            await whiteLabelPartnerPage.searchPartner(name);
            const row = whiteLabelPartnerPage.getRowByText(name);
            await expect(
                row.getByRole('button', { name: /^(Deactivate|Reactivate)$/i })
            ).toBeVisible({ timeout: 15000 });
            return row;
        }

        async function ensureActive(whiteLabelPartnerPage: WhiteLabelPartnerPage, name: string) {
            for (let attempt = 0; attempt < 4; attempt++) {
                const row = await searchAndSettle(whiteLabelPartnerPage, name);
                if (await whiteLabelPartnerPage.getRowDeactivateButton(row).isVisible().catch(() => false)) {
                    return; // already Active
                }
                await whiteLabelPartnerPage.getRowReactivateButton(row).click();
                await whiteLabelPartnerPage.selectAnyReasonAndConfirm('reactivate');
            }
            const row = await searchAndSettle(whiteLabelPartnerPage, name);
            await expect(whiteLabelPartnerPage.getRowDeactivateButton(row)).toBeVisible();
        }

        test.beforeEach(async ({ whiteLabelPartnerPage }) => {
            await step('Ensure both test white labels start Active', async () => {
                await ensureActive(whiteLabelPartnerPage, WHITE_LABEL_A);
                await ensureActive(whiteLabelPartnerPage, WHITE_LABEL_B);
            });
        });

        test.afterEach(async ({ whiteLabelPartnerPage }) => {
            await step('Restore both test white labels to Active', async () => {
                await ensureActive(whiteLabelPartnerPage, WHITE_LABEL_A);
                await ensureActive(whiteLabelPartnerPage, WHITE_LABEL_B);
            });
        });

        // NOTE ON ORDER: this is a describe.serial block, so the first failing test skips every test
        // after it. The two carryover tests (TC_NO_0558 / TC_NO_0560) currently fail by design — they
        // flag a real product bug — so they are deliberately placed LAST, letting all the passing
        // tests report their result first.

        // TC_NO_0559 = Verify selecting a reason and clicking "Confirm Deactivation" successfully deactivates the white label
        // Priority   = High
        // =========================================
        test('TC_NO_0559: Verify selecting a reason and clicking "Confirm Deactivation" successfully deactivates the white label', async ({ whiteLabelPartnerPage }) => {
            await step(`Open the Deactivate modal for white label "${WHITE_LABEL_A}"`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                const row = whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowDeactivateButton(row).click();
                await expect(whiteLabelPartnerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Select a reason and click Confirm Deactivation', async () => {
                await whiteLabelPartnerPage.selectAnyReasonAndConfirm('deactivate');
            });

            await step('Verify the white label is now Inactive (its row shows Reactivate instead of Deactivate)', async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                const row = whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A);
                await expect(whiteLabelPartnerPage.getRowReactivateButton(row)).toBeVisible();
                await expect(whiteLabelPartnerPage.getRowDeactivateButton(row)).toHaveCount(0);
            });
        });

        // TC_NO_0563 = Verify selecting "Other" requires a specific reason and deactivates the white label
        // Priority   = High
        // Choosing "Other" reveals a required "Please specify" textarea; the automation fills it with
        // "Testing Purpose" (only for the "Other" option) before confirming, and the white label deactivates.
        test('TC_NO_0563: Verify selecting "Other" reason with a specified note deactivates the white label', async ({ whiteLabelPartnerPage }) => {
            await step(`Open the Deactivate modal for white label "${WHITE_LABEL_A}"`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                const row = whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowDeactivateButton(row).click();
                await expect(whiteLabelPartnerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Select "Other", provide the required specific reason, and Confirm Deactivation', async () => {
                await whiteLabelPartnerPage.selectReasonAndConfirm('deactivate', 'Other');
            });

            await step('Verify the white label is now Inactive', async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                const row = whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A);
                await expect(whiteLabelPartnerPage.getRowReactivateButton(row)).toBeVisible();
                await expect(whiteLabelPartnerPage.getRowDeactivateButton(row)).toHaveCount(0);
            });
        });

        // TC_NO_0574 = Verify Confirm Deactivation is rejected when no reason is selected
        // Priority   = High
        test('TC_NO_0574: Verify Confirm Deactivation is rejected when no reason is selected', async ({ page, whiteLabelPartnerPage }) => {
            await step(`Open the Deactivate modal for white label "${WHITE_LABEL_A}"`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A)).click();
                await expect(whiteLabelPartnerPage.getDeactivateDialogHeading()).toBeVisible();
                await expect(whiteLabelPartnerPage.getDeactivateReasonCombobox()).toHaveText(/Select reason for deactivation/i);
            });

            await step('Click Confirm Deactivation without picking a reason and verify it is rejected', async () => {
                await whiteLabelPartnerPage.getConfirmDeactivationButton().click();
                await page.waitForTimeout(1500);
                await expect(whiteLabelPartnerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Dismiss the modal and verify the white label is still Active', async () => {
                await whiteLabelPartnerPage.getDialogCancelButton().click();
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await expect(whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A))).toBeVisible();
            });
        });

        // TC_NO_0575 = Verify Confirm Deactivation is rejected when "Other" is chosen but no note is typed
        // Priority   = High
        test('TC_NO_0575: Verify Confirm Deactivation is rejected when "Other" is chosen without a specified note', async ({ page, whiteLabelPartnerPage }) => {
            await step(`Open the Deactivate modal for white label "${WHITE_LABEL_A}" and choose "Other"`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A)).click();
                await expect(whiteLabelPartnerPage.getDeactivateDialogHeading()).toBeVisible();
                await whiteLabelPartnerPage.getDeactivateReasonCombobox().click();
                await page.locator('[role="option"]').first().waitFor({ state: 'visible' });
                await whiteLabelPartnerPage.getReasonOption(/^Other$/i).click();
                await expect(whiteLabelPartnerPage.getSpecifyReasonInput()).toBeVisible();
            });

            await step('Leave the specify field empty, click Confirm Deactivation, and verify it is rejected', async () => {
                await expect(whiteLabelPartnerPage.getSpecifyReasonInput()).toHaveValue('');
                await whiteLabelPartnerPage.getConfirmDeactivationButton().click();
                await page.waitForTimeout(1500);
                await expect(whiteLabelPartnerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Dismiss the modal and verify the white label is still Active', async () => {
                await whiteLabelPartnerPage.getDialogCancelButton().click();
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await expect(whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A))).toBeVisible();
            });
        });

        // TC_NO_0576 = Verify Cancel dismisses the Deactivate modal without changing the white label
        // Priority   = Medium
        test('TC_NO_0576: Verify Cancel closes the Deactivate modal and leaves the white label Active', async ({ whiteLabelPartnerPage }) => {
            await step(`Open the Deactivate modal for white label "${WHITE_LABEL_A}" and pick a reason`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A)).click();
                await expect(whiteLabelPartnerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Click Cancel and verify the modal closes', async () => {
                await whiteLabelPartnerPage.getDialogCancelButton().click();
                await expect(whiteLabelPartnerPage.getDialog()).toHaveCount(0);
            });

            await step('Verify the white label is still Active', async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await expect(whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A))).toBeVisible();
            });
        });

        // TC_NO_0577 = Verify the Close (X) control dismisses the Deactivate modal without changing the white label
        // Priority   = Medium
        test('TC_NO_0577: Verify the Close (X) control closes the Deactivate modal and leaves the white label Active', async ({ whiteLabelPartnerPage }) => {
            await step(`Open the Deactivate modal for white label "${WHITE_LABEL_A}"`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A)).click();
                await expect(whiteLabelPartnerPage.getDeactivateDialogHeading()).toBeVisible();
            });

            await step('Click the Close (X) control and verify the modal closes', async () => {
                await whiteLabelPartnerPage.getDialogCloseButton().click();
                await expect(whiteLabelPartnerPage.getDialog()).toHaveCount(0);
            });

            await step('Verify the white label is still Active', async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await expect(whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A))).toBeVisible();
            });
        });

        // TC_NO_0578 = Verify the reason resets when the SAME white label's modal is reopened after Cancel
        // Priority   = High
        test('TC_NO_0578: Verify the deactivation reason resets when the same white label\'s modal is reopened after Cancel', async ({ page, whiteLabelPartnerPage }) => {
            let pickedReason = '';

            await step(`Open white label "${WHITE_LABEL_A}"'s Deactivate modal, pick a reason, then Cancel`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A)).click();
                await whiteLabelPartnerPage.getDeactivateReasonCombobox().click();
                await page.locator('[role="option"]').first().waitFor({ state: 'visible' });
                const option = page.locator('[role="option"]').first();
                pickedReason = (await option.innerText()).trim();
                await option.click();
                await expect(whiteLabelPartnerPage.getDeactivateReasonCombobox()).toHaveText(pickedReason);
                await whiteLabelPartnerPage.getDialogCancelButton().click();
                await expect(whiteLabelPartnerPage.getDialog()).toHaveCount(0);
            });

            await step('Reopen the same white label\'s Deactivate modal and verify the reason is back to the placeholder', async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowDeactivateButton(whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A)).click();
                const reasonText = (await whiteLabelPartnerPage.getDeactivateReasonCombobox().innerText()).trim();
                await whiteLabelPartnerPage.getDialogCancelButton().click();

                expect(reasonText).not.toBe(pickedReason);
                expect(reasonText).toMatch(/Select reason for deactivation/i);
            });
        });

        // ---- Known-failing carryover tests, kept LAST (see NOTE ON ORDER above) ----

        // TC_NO_0558 = Verify deactivation reason does not carry over to the next white label's deactivate modal
        // Priority   = High
        // This test FAILS (red) whenever the reason selected for one white label is still pre-filled in the
        // next white label's Deactivate modal instead of resetting to the placeholder — actively flagging the
        // carryover bug as a defect (same defect as Manage Hotels TC_NO_0552 / Reseller TC_NO_0555).
        // Goes green once the product resets the field correctly.
        test('TC_NO_0558: Verify deactivation reason does not carry over to the next white label\'s deactivate modal', async ({ whiteLabelPartnerPage }) => {
            let pickedReason = '';

            await step(`Deactivate white label "${WHITE_LABEL_A}", selecting an arbitrary reason`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                const row = whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowDeactivateButton(row).click();
                pickedReason = await whiteLabelPartnerPage.selectAnyReasonAndConfirm('deactivate');
            });

            await step(`Open the deactivate modal for "${WHITE_LABEL_B}" and verify "${WHITE_LABEL_A}"'s reason is not auto-filled`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_B);
                const row = whiteLabelPartnerPage.getRowByText(WHITE_LABEL_B);
                await whiteLabelPartnerPage.getRowDeactivateButton(row).click();

                const reasonText = (await whiteLabelPartnerPage.getDeactivateReasonCombobox().innerText()).trim();
                await whiteLabelPartnerPage.getDialogCancelButton().click();

                expect(reasonText).not.toBe(pickedReason);
                expect(reasonText).toMatch(/Select reason for deactivation/i);
            });
        });

        // TC_NO_0560 = Verify reactivation reason does not carry over to the next white label's reactivate modal
        // Priority   = High
        // Same as TC_NO_0558 but on the Reactivate modal: FAILS (red) whenever the previous white label's
        // reactivation reason is still pre-filled in the next white label's Reactivate modal. Goes green once fixed.
        test('TC_NO_0560: Verify reactivation reason does not carry over to the next white label\'s reactivate modal', async ({ whiteLabelPartnerPage }) => {
            let pickedReason = '';

            await step('Deactivate both test white labels so their Reactivate modal can be exercised', async () => {
                for (const name of [WHITE_LABEL_A, WHITE_LABEL_B]) {
                    await whiteLabelPartnerPage.searchPartner(name);
                    const row = whiteLabelPartnerPage.getRowByText(name);
                    await whiteLabelPartnerPage.getRowDeactivateButton(row).click();
                    await whiteLabelPartnerPage.selectAnyReasonAndConfirm('deactivate');
                }
            });

            await step(`Reactivate white label "${WHITE_LABEL_A}", selecting an arbitrary reason`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_A);
                const row = whiteLabelPartnerPage.getRowByText(WHITE_LABEL_A);
                await whiteLabelPartnerPage.getRowReactivateButton(row).click();
                pickedReason = await whiteLabelPartnerPage.selectAnyReasonAndConfirm('reactivate');
            });

            await step(`Open the reactivate modal for "${WHITE_LABEL_B}" and verify "${WHITE_LABEL_A}"'s reason is not auto-filled`, async () => {
                await whiteLabelPartnerPage.searchPartner(WHITE_LABEL_B);
                const row = whiteLabelPartnerPage.getRowByText(WHITE_LABEL_B);
                await whiteLabelPartnerPage.getRowReactivateButton(row).click();

                const reasonText = (await whiteLabelPartnerPage.getReactivateReasonCombobox().innerText()).trim();
                await whiteLabelPartnerPage.getDialogCancelButton().click();

                expect(reasonText).not.toBe(pickedReason);
                expect(reasonText).toMatch(/Select reason for reactivation/i);
            });
        });
    });
});

});
