import { test, expect } from '../shared/fixtures';
import { WebsiteStudioPage } from '../../../pages/HotelPages/WebsiteStudio/WebsiteStudioPage';
import { step } from '../../shared/step-logger';

test.describe('Hotel Website Builder Page', () => {

    test.describe('Functional Tests', () => {

        // ========== TC_NO_0689 =====================
        // TC_NO_0689 = Verify only Unpublished templates expose a Delete option; the Published
        // template does not
        // Priority   = High
        // Confirmed live 2026-07-27: the trash icon on the thumbnail is present on every
        // Unpublished card and entirely absent from the Published card's markup (not just
        // disabled). Purely observational against whatever templates already exist for the
        // shared test property - no mutation needed.
        // =========================================
        test('TC_NO_0689: Verify only Unpublished templates expose a Delete option', async ({ websiteBuilderPage: builder }) => {
            await step('Find the currently Published template and verify it has no Delete button', async () => {
                const publishedName = await builder.getPublishedCardName();
                expect(publishedName).not.toBeNull();
                await expect(builder.getDeleteButton(publishedName!)).toHaveCount(0);
            });

            await step('Verify every Unpublished template has a Delete button', async () => {
                // Not a hedge: this asserts a per-item property across every card that happens to
                // be Unpublished (a genuinely variable, real-data-dependent set) — it doesn't skip
                // the assertion to let anything pass, it just scopes which cards it applies to.
                const names = await builder.getCardNames();
                for (const name of names) {
                    // eslint-disable-next-line playwright/no-conditional-in-test -- per-item scoping over real data, not a hedge; see comment above
                    if (await builder.getCardStatus(name) === 'Unpublished') {
                        // eslint-disable-next-line playwright/no-conditional-expect -- see comment above
                        await expect(builder.getDeleteButton(name)).toHaveCount(1);
                    }
                }
            });
        });

        // ========== TC_NO_0690 =====================
        // TC_NO_0690 = Verify deleting an Unpublished template removes it from the list
        // Priority   = High
        // Uses a disposable "Make a copy" of an existing template as the delete target rather
        // than a real pre-existing card, so the shared property's real template set is
        // untouched.
        // =========================================
        test('TC_NO_0690: Verify deleting an Unpublished template removes it from the list', async ({ websiteBuilderPage: builder }) => {
            const originalName = await builder.getFirstOriginalCardName();
            const copyName = `Copy of ${originalName}`;

            await step('Create a disposable copy to delete', async () => {
                const countBefore = await builder.getCardCount();
                await builder.makeCopy(originalName);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
                await expect(builder.cards).toHaveCount(countBefore + 1);
            });

            await step('Delete the copy and verify it is removed', async () => {
                const countBeforeDelete = await builder.getCardCount();
                await builder.deleteCard(copyName);
                await expect(builder.getCardByName(copyName)).toHaveCount(0, { timeout: 10000 });
                await expect(builder.cards).toHaveCount(countBeforeDelete - 1);
            });
        });

        // ========== TC_NO_0691 =====================
        // TC_NO_0691 = Verify "Make a copy" duplicates a template as a new Unpublished entry
        // Priority   = High
        // Confirmed live 2026-07-27: the ⋮ menu's only item, "Make a copy", is a fast (~4s)
        // duplicate (not a new AI generation) named "Copy of {original}" and always created
        // Unpublished, regardless of whether the source was Published or Unpublished.
        // =========================================
        test('TC_NO_0691: Verify "Make a copy" duplicates a template as a new Unpublished entry', async ({ websiteBuilderPage: builder }) => {
            const publishedName = await builder.getPublishedCardName();
            expect(publishedName).not.toBeNull();
            const copyName = `Copy of ${publishedName}`;

            await step('Make a copy of the Published template', async () => {
                await builder.makeCopy(publishedName!);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
            });

            await step('Verify the copy is Unpublished even though its source is Published', async () => {
                expect(await builder.getCardStatus(copyName)).toBe('Unpublished');
            });

            await step('Clean up the disposable copy', async () => {
                await builder.deleteCard(copyName);
                await expect(builder.getCardByName(copyName)).toHaveCount(0, { timeout: 10000 });
            });
        });

        // ========== TC_NO_0692 =====================
        // TC_NO_0692 = Verify only one template can be Published at a time
        // Priority   = High
        // Confirmed live 2026-07-27: a property has exactly one public slug (shown in the
        // Publish confirmation dialog); publishing a new template silently flips whichever
        // template was previously Published back to Unpublished - no warning or block. This test
        // publishes a disposable copy (not a real template) to prove the rule, then restores the
        // original Published template and deletes the copy.
        // NOTE: this temporarily changes which template is Published for the shared test
        // property. Like other shared-state tests in this suite, a failure here under parallel
        // execution isn't necessarily a regression - re-run in isolation first (see CLAUDE.md's
        // "Flakiness under parallel load").
        // =========================================
        test('TC_NO_0692: Verify only one template can be Published at a time', async ({ websiteBuilderPage: builder }) => {
            const originalPublished = await builder.getPublishedCardName();
            expect(originalPublished).not.toBeNull();
            const copyName = `Copy of ${originalPublished}`;

            await step('Create a disposable copy and publish it', async () => {
                await builder.makeCopy(originalPublished!);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
                await builder.publishCard(copyName);
                await expect(builder.getUnpublishButton(copyName)).toBeVisible({ timeout: 10000 });
            });

            await step('Verify the previously-Published template automatically became Unpublished', async () => {
                expect(await builder.getCardStatus(originalPublished!)).toBe('Unpublished');
                expect(await builder.getCardStatus(copyName)).toBe('Published');
            });

            await step('Restore: unpublish the copy, re-publish the original, delete the copy', async () => {
                await builder.unpublishCard(copyName);
                await expect(builder.getPublishButton(copyName)).toBeVisible({ timeout: 10000 });
                await builder.publishCard(originalPublished!);
                await expect(builder.getUnpublishButton(originalPublished!)).toBeVisible({ timeout: 10000 });
                await builder.deleteCard(copyName);
                await expect(builder.getCardByName(copyName)).toHaveCount(0, { timeout: 10000 });
            });

            await step('Verify the original template is Published again', async () => {
                expect(await builder.getCardStatus(originalPublished!)).toBe('Published');
            });
        });

        // ========== TC_NO_0693 =====================
        // TC_NO_0693 = Verify the Edit button opens the website page-builder editor
        // Priority   = High
        // Confirmed live 2026-07-27: Edit is an in-place SPA state change (the URL stays
        // /website/builder) into a drag-and-drop page editor showing an "All Pages" section list
        // and per-section content fields - not a new tab and not a distinct route, so returning
        // to the grid uses builder.goto() again rather than page.goBack() (goBack() unwinds past
        // the builder's own history entry to /dashboard).
        // =========================================
        test('TC_NO_0693: Verify the Edit button opens the website page-builder editor', async ({ websiteBuilderPage: builder }) => {
            const name = await builder.getFirstOriginalCardName();

            await step('Click Edit and verify the page-builder editor loads', async () => {
                await builder.clickEdit(name);
                await expect(builder.getEditorAllPagesHeading()).toBeVisible({ timeout: 15000 });
            });

            await step('Return to the Website Builder grid', async () => {
                await builder.goto();
                await expect(builder.pageHeading).toBeVisible();
            });
        });

        // ========== TC_NO_0694 =====================
        // TC_NO_0694 = Verify the Preview button on an Unpublished template either opens a
        // preview or shows a "slug not configured" message - never silently does nothing
        // Priority   = Medium
        // Confirmed live 2026-07-27 that Preview on a never-published record CAN show a toast -
        // "Website slug not configured. Please set up your website slug first." - but a repeat
        // run against an equivalent fresh copy instead opened a live preview in a new tab. The
        // exact condition that picks one path over the other wasn't pinned down (not a parallel-
        // load artifact - reproduced with --workers=1), so this asserts the button produces one
        // of those two real, working outcomes rather than hardcoding just the one first observed.
        // =========================================
        test('TC_NO_0694: Verify Preview on an Unpublished template opens a preview or shows a slug-not-configured message', async ({ page, context, websiteBuilderPage: builder }) => {
            const originalName = await builder.getFirstOriginalCardName();
            const copyName = `Copy of ${originalName}`;

            await step('Create a disposable, never-published copy', async () => {
                await builder.makeCopy(originalName);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
            });

            await step('Click Preview and verify it either opens a preview tab or shows the slug-not-configured toast', async () => {
                const popupPromise = context.waitForEvent('page', { timeout: 5000 }).catch(() => null);
                await builder.clickPreview(copyName);
                const popup = await popupPromise;
                // Confirmed live and documented above: this genuinely goes either way. Both
                // branches assert a real outcome — not a hedge that lets either pass vacuously.
                if (popup) {
                    await popup.waitForLoadState('domcontentloaded');
                    // eslint-disable-next-line playwright/no-conditional-expect -- genuine documented non-determinism; see comment above
                    expect(popup.url()).not.toBe('about:blank');
                    await popup.close();
                } else {
                    // eslint-disable-next-line playwright/no-conditional-expect -- genuine documented non-determinism; see comment above
                    await expect(page.getByText(/Website slug not configured/i)).toBeVisible({ timeout: 10000 });
                }
            });

            await step('Clean up the disposable copy', async () => {
                await builder.deleteCard(copyName);
                await expect(builder.getCardByName(copyName)).toHaveCount(0, { timeout: 10000 });
            });
        });

        // ========== TC_NO_0695 =====================
        // TC_NO_0695 = Verify the Visit button on the Published template opens the live site in
        // a new tab
        // Priority   = High
        // =========================================
        test('TC_NO_0695: Verify the Visit button on the Published template opens the live site in a new tab', async ({ context, websiteBuilderPage: builder }) => {
            const publishedName = await builder.getPublishedCardName();
            expect(publishedName).not.toBeNull();

            const [newTab] = await Promise.all([
                context.waitForEvent('page'),
                builder.clickVisit(publishedName!),
            ]);
            await newTab.waitForLoadState('domcontentloaded');
            expect(newTab.url()).toMatch(/^https:\/\/[^/]+\.staging\.apycue\.site\/?$/);
            await newTab.close();
        });

        // ========== TC_NO_0696 =====================
        // TC_NO_0696 = Verify renaming a template via the pencil icon updates its display name
        // Priority   = Medium
        // Confirmed live 2026-07-27: the hover-reveal pencil next to the name swaps the heading
        // for an inline <input> (maxlength 30); typing a new value and pressing Enter commits it
        // with no toast. Uses a disposable copy so the rename (and its cleanup) never touches a
        // real template.
        // =========================================
        test('TC_NO_0696: Verify renaming a template via the pencil icon updates its display name', async ({ websiteBuilderPage: builder }) => {
            const originalName = await builder.getFirstOriginalCardName();
            const copyName = `Copy of ${originalName}`;
            const renamedTo = 'QA Rename Test';

            await step('Create a disposable copy to rename', async () => {
                await builder.makeCopy(originalName);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
            });

            await step('Rename it and verify the new name is displayed', async () => {
                await builder.renameCard(copyName, renamedTo);
                await expect(builder.getCardByName(renamedTo)).toBeVisible({ timeout: 10000 });
            });

            await step('Clean up the disposable copy', async () => {
                await builder.deleteCard(renamedTo);
                await expect(builder.getCardByName(renamedTo)).toHaveCount(0, { timeout: 10000 });
            });
        });

        // ========== TC_NO_0697 =====================
        // TC_NO_0697 = Verify Website Studio's "Generate Website" button is disabled once the
        // property has reached the 12-template cap
        // Priority   = Medium
        // The staging environment hard-caps real AI website generation at 12 per property (see
        // CLAUDE.md's Website Studio section) - confirmed distinct from "Make a copy", which is
        // free. This test is deliberately OBSERVATIONAL: it checks the CURRENT template count and
        // only asserts the disabled state if the property has genuinely reached 12. It never
        // drives the count up to 12 itself, since doing so would burn real, scarce, shared
        // generation slots (the same resource TC_NO_0680/0688 are opt-in gated to protect).
        // If the cap hasn't been reached, this documents the current count and skips rather than
        // faking the precondition.
        // =========================================
        test('TC_NO_0697: Verify Generate Website is disabled once the property has 12 templates', async ({ page, websiteBuilderPage: builder }) => {
            const count = await builder.getCardCount();
            test.skip(count < 12, `Property currently has ${count}/12 templates - cannot verify the cap without spending real generation slots to reach it. Re-run once the property is naturally at 12.`);

            const studio = new WebsiteStudioPage(page);
            await studio.goto();
            await expect(studio.generateWebsiteButton).toBeDisabled();
        });

        // ========== TC_NO_0703 =====================
        // TC_NO_0703 = Verify Cancel on the Delete confirmation dialog does not delete the
        // template
        // Priority   = High
        // Confirmed live 2026-07-28: the Delete dialog's Cancel button is a true no-op - the
        // dialog closes and the card is untouched. Uses a disposable copy so a false-negative
        // here (an accidental real delete) never costs a real template.
        // =========================================
        test('TC_NO_0703: Verify Cancel on the Delete confirmation dialog does not delete the template', async ({ websiteBuilderPage: builder }) => {
            const originalName = await builder.getFirstOriginalCardName();
            const copyName = `Copy of ${originalName}`;

            await step('Create a disposable copy', async () => {
                await builder.makeCopy(originalName);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
            });

            await step('Open the Delete dialog and click Cancel', async () => {
                await builder.getDeleteButton(copyName).click();
                await expect(builder.getDialog()).toBeVisible();
                await builder.cancelDialog();
            });

            await step('Verify the template still exists', async () => {
                await expect(builder.getDialog()).toHaveCount(0);
                await expect(builder.getCardByName(copyName)).toBeVisible();
            });

            await step('Clean up the disposable copy', async () => {
                await builder.deleteCard(copyName);
                await expect(builder.getCardByName(copyName)).toHaveCount(0, { timeout: 10000 });
            });
        });

        // ========== TC_NO_0704 =====================
        // TC_NO_0704 = Verify Cancel on the Publish confirmation dialog does not publish the
        // template
        // Priority   = High
        // Uses a disposable copy as the Cancel target so the real Published template for the
        // property is never touched by this test.
        // =========================================
        test('TC_NO_0704: Verify Cancel on the Publish confirmation dialog does not publish the template', async ({ websiteBuilderPage: builder }) => {
            const originalName = await builder.getFirstOriginalCardName();
            const copyName = `Copy of ${originalName}`;
            const publishedBefore = await builder.getPublishedCardName();

            await step('Create a disposable copy', async () => {
                await builder.makeCopy(originalName);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
            });

            await step('Open the Publish dialog and click Cancel', async () => {
                await builder.getPublishButton(copyName).click();
                await expect(builder.getDialog()).toBeVisible();
                await builder.cancelDialog();
            });

            await step('Verify the copy is still Unpublished and the real Published template is unchanged', async () => {
                await expect(builder.getDialog()).toHaveCount(0);
                expect(await builder.getCardStatus(copyName)).toBe('Unpublished');
                expect(await builder.getPublishedCardName()).toBe(publishedBefore);
            });

            await step('Clean up the disposable copy', async () => {
                await builder.deleteCard(copyName);
                await expect(builder.getCardByName(copyName)).toHaveCount(0, { timeout: 10000 });
            });
        });

        // ========== TC_NO_0705 =====================
        // TC_NO_0705 = Verify Cancel on the Unpublish confirmation dialog does not unpublish the
        // template
        // Priority   = High
        // Runs directly against the real Published template - safe because Cancel is a no-op
        // (confirmed live), so the property's Published state is never actually changed.
        // =========================================
        test('TC_NO_0705: Verify Cancel on the Unpublish confirmation dialog does not unpublish the template', async ({ websiteBuilderPage: builder }) => {
            const publishedName = await builder.getPublishedCardName();
            expect(publishedName).not.toBeNull();

            await step('Open the Unpublish dialog and click Cancel', async () => {
                await builder.getUnpublishButton(publishedName!).click();
                await expect(builder.getDialog()).toBeVisible();
                await builder.cancelDialog();
            });

            await step('Verify the template is still Published', async () => {
                await expect(builder.getDialog()).toHaveCount(0);
                expect(await builder.getCardStatus(publishedName!)).toBe('Published');
            });
        });

        // ========== TC_NO_0706 =====================
        // TC_NO_0706 = Verify pressing Escape while renaming discards the edit
        // Priority   = Medium
        // Confirmed live 2026-07-28: Escape reverts the inline rename input back to the
        // original name - distinct from blur (see TC_NO_0707), which commits instead.
        // =========================================
        test('TC_NO_0706: Verify pressing Escape while renaming discards the edit', async ({ websiteBuilderPage: builder }) => {
            const originalName = await builder.getFirstOriginalCardName();
            const copyName = `Copy of ${originalName}`;

            await step('Create a disposable copy and start renaming it', async () => {
                await builder.makeCopy(originalName);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
                await builder.openRenamePencil(copyName);
                await builder.getActiveRenameInput().fill('SHOULD NOT SAVE');
            });

            await step('Press Escape and verify the original name is retained', async () => {
                await builder.getActiveRenameInput().press('Escape');
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 5000 });
                await expect(builder.getCardByName('SHOULD NOT SAVE')).toHaveCount(0);
            });

            await step('Clean up the disposable copy', async () => {
                await builder.deleteCard(copyName);
                await expect(builder.getCardByName(copyName)).toHaveCount(0, { timeout: 10000 });
            });
        });

        // ========== TC_NO_0707 =====================
        // TC_NO_0707 = Verify clicking away from the rename field (blur) commits the new name,
        // the same as pressing Enter
        // Priority   = Medium
        // Confirmed live 2026-07-28: unlike Escape, losing focus commits the edit - a real, easy
        // to get wrong assumption (naively expecting only Enter to save).
        // =========================================
        test('TC_NO_0707: Verify clicking away from the rename field commits the new name', async ({ websiteBuilderPage: builder }) => {
            const originalName = await builder.getFirstOriginalCardName();
            const copyName = `Copy of ${originalName}`;
            const renamedTo = 'QA Blur Commit Test';

            await step('Create a disposable copy and start renaming it', async () => {
                await builder.makeCopy(originalName);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
                await builder.openRenamePencil(copyName);
                await builder.getActiveRenameInput().fill(renamedTo);
            });

            await step('Click elsewhere (blur) and verify the new name was committed', async () => {
                await builder.pageHeading.click();
                await expect(builder.getCardByName(renamedTo)).toBeVisible({ timeout: 5000 });
            });

            await step('Clean up the disposable (renamed) copy', async () => {
                await builder.deleteCard(renamedTo);
                await expect(builder.getCardByName(renamedTo)).toHaveCount(0, { timeout: 10000 });
            });
        });
    });

});
