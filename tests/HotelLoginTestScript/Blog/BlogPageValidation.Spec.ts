import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Hotel Blog Page', () => {

    test.describe('Validation Tests', () => {

        test.describe('Posts Tab', () => {

            // ========== TC_NO_0722 =====================
            // TC_NO_0722 = Verify closing the Create New Post dialog via Close discards it without
            // creating a post
            // Priority   = Medium
            // =========================================
            test('TC_NO_0722: Verify closing the Create New Post dialog via Close discards it without creating a post', async ({ blogPostsPage }) => {
                const countBefore = await blogPostsPage.getPostCount();

                await blogPostsPage.clickCreateNewPost();
                await blogPostsPage.getBlogTopicInput().fill('QA Explore Should Not Be Created');
                await blogPostsPage.closeCreatePostDialog();

                await expect(blogPostsPage.getCreatePostDialog()).toHaveCount(0);
                await expect(blogPostsPage.getPostCards()).toHaveCount(countBefore);
            });

            // ========== TC_NO_0723 =====================
            // TC_NO_0723 = Verify Cancel on the Delete Post confirmation is a true no-op
            // Priority   = Medium
            // Safe against a real post since Cancel is expected to leave state unchanged - no
            // fixture needed per the read-only/Cancel-check policy for this suite.
            // =========================================
            test('TC_NO_0723: Verify Cancel on the Delete Post confirmation is a true no-op', async ({ blogPostsPage }) => {
                const titles = await blogPostsPage.getPostTitles();
                const target = titles[0];
                const countBefore = await blogPostsPage.getPostCount();

                await blogPostsPage.getPostDeleteButton(target).click();
                await expect(blogPostsPage.getAlertDialog()).toBeVisible();
                await blogPostsPage.cancelAlertDialog();

                await expect(blogPostsPage.getAlertDialog()).toHaveCount(0);
                await expect(blogPostsPage.getPostCardByTitle(target)).toBeVisible();
                await expect(blogPostsPage.getPostCards()).toHaveCount(countBefore);
            });

            // ========== TC_NO_0749 =====================
            // TC_NO_0749 = Verify a whitespace-only Blog Topic keeps Generate Blog disabled,
            // same as a fully empty topic
            // Priority   = Medium
            // Confirmed live 2026-07-29: the field is trimmed before the enable check runs, so
            // spaces alone don't satisfy it - same "blank submit" family as TC_NO_0712, just
            // with whitespace instead of nothing. No maxlength attribute exists on this field
            // either, so there is no maximum-length behavior to assert here.
            // =========================================
            test('TC_NO_0749: Verify a whitespace-only Blog Topic keeps Generate Blog disabled', async ({ blogPostsPage }) => {
                await blogPostsPage.clickCreateNewPost();

                await blogPostsPage.getBlogTopicInput().fill('   ');
                await expect(blogPostsPage.getGenerateBlogButton()).toBeDisabled();

                await blogPostsPage.closeCreatePostDialog();
            });
        });

        test.describe('Category Tab', () => {

            // ========== TC_NO_0729 =====================
            // TC_NO_0729 = Verify submitting Create Category with Category Name and Meta Title
            // both empty shows inline required-field errors and creates nothing
            // Priority   = High
            // Confirmed live 2026-07-29: unlike most of this app's "fails silently" pattern, this
            // form shows real inline error text - "Please enter a category name" / "Please enter a
            // meta title" - directly under the empty fields. Real, non-mutating check.
            // =========================================
            test('TC_NO_0729: Verify submitting Create Category with empty Category Name and Meta Title shows inline errors', async ({ blogCategoryPage }) => {
                const countBefore = await blogCategoryPage.getCategoryTableRows().count();

                await blogCategoryPage.clickCreateNewCategory();
                await blogCategoryPage.getCategorySaveButton().click();

                await expect(blogCategoryPage.getCategoryNameRequiredError()).toBeVisible();
                await expect(blogCategoryPage.getCategoryMetaTitleRequiredError()).toBeVisible();
                await expect(blogCategoryPage.getCategoryDrawer()).toBeVisible();
                expect(await blogCategoryPage.getCategoryTableRows().count()).toBe(countBefore);

                await blogCategoryPage.getCategoryCancelButton().click();
            });

            // ========== TC_NO_0742 =====================
            // TC_NO_0742 = Verify a whitespace-only Category Name and Meta Title are rejected
            // the same way as fully empty ones
            // Priority   = Medium
            // Confirmed live 2026-07-29: both fields are trimmed server-side before the
            // required check runs - spaces alone trigger the identical inline errors as
            // TC_NO_0729's empty-field case, not a different message and not silent acceptance.
            // =========================================
            test('TC_NO_0742: Verify a whitespace-only Category Name and Meta Title are rejected the same as empty', async ({ blogCategoryPage }) => {
                const countBefore = await blogCategoryPage.getCategoryTableRows().count();

                await blogCategoryPage.clickCreateNewCategory();
                await blogCategoryPage.fillCategoryForm({ name: '   ', metaTitle: '   ' });
                await blogCategoryPage.getCategorySaveButton().click();

                await expect(blogCategoryPage.getCategoryNameRequiredError()).toBeVisible();
                await expect(blogCategoryPage.getCategoryMetaTitleRequiredError()).toBeVisible();
                await expect(blogCategoryPage.getCategoryDrawer()).toBeVisible();
                expect(await blogCategoryPage.getCategoryTableRows().count()).toBe(countBefore);

                await blogCategoryPage.getCategoryCancelButton().click();
            });

            // ========== TC_NO_0730 =====================
            // TC_NO_0730 = Verify the Description field enforces a 500-character maximum length
            // Priority   = Low
            // =========================================
            test('TC_NO_0730: Verify the Category Description field enforces a 500-character maximum length', async ({ blogCategoryPage }) => {
                await blogCategoryPage.clickCreateNewCategory();

                await expect(blogCategoryPage.getCategoryDescriptionInput()).toHaveAttribute('maxlength', '500');
                const overlong = 'A'.repeat(600);
                await blogCategoryPage.getCategoryDescriptionInput().fill(overlong);
                const actual = await blogCategoryPage.getCategoryDescriptionInput().inputValue();
                expect(actual.length).toBeLessThanOrEqual(500);

                await blogCategoryPage.getCategoryCancelButton().click();
            });

            // ========== TC_NO_0744 =====================
            // TC_NO_0744 = Verify a duplicate Category Name is rejected with an inline
            // "already taken" slug error and creates nothing
            // Priority   = High
            // Confirmed live 2026-07-29: Category Name auto-generates a URL slug, and a second
            // category whose name slugifies to the same value is blocked with "The Slug is
            // already taken" shown near the Category URL field - the dialog stays open and no
            // duplicate row is created. This is the OPPOSITE of Authors (TC_NO_0748) and of the
            // Resellers/White Labels pages documented elsewhere in this file, which both accept
            // duplicate names/emails - don't assume this app is consistent across pages.
            // =========================================
            test('TC_NO_0744: Verify a duplicate Category Name is rejected with an inline slug-taken error', async ({ blogCategoryPage }) => {
                const name = `QA Explore Dup Category ${Date.now()}`;

                await step('Create the first category', async () => {
                    await blogCategoryPage.createCategory(name, 'QA Meta Title A');
                    await expect(blogCategoryPage.getCategoryRowByName(name)).toBeVisible({ timeout: 10000 });
                });

                await step('Attempt to create a second category with the identical name', async () => {
                    await blogCategoryPage.clickCreateNewCategory();
                    await blogCategoryPage.fillCategoryForm({ name, metaTitle: 'QA Meta Title B' });
                    await blogCategoryPage.getCategorySaveButton().click();

                    await expect(blogCategoryPage.getCategorySlugTakenError()).toBeVisible({ timeout: 5000 });
                    await expect(blogCategoryPage.getCategoryDrawer()).toBeVisible();
                    await expect(blogCategoryPage.getCategoryRowByName(name)).toHaveCount(1);
                    await blogCategoryPage.getCategoryCancelButton().click();
                });

                await step('Clean up', async () => {
                    await blogCategoryPage.deleteCategory(name);
                    await expect(blogCategoryPage.getCategoryRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0745 =====================
            // TC_NO_0745 = Verify a Category Name containing markup/special characters is
            // accepted and rendered as plain text, not executed
            // Priority   = Medium
            // Confirmed live 2026-07-29: there is no character-set restriction on Category
            // Name - a name containing "<script>", "&", and quotes saves successfully, the
            // slug is auto-generated safely (special characters stripped), and the name is
            // rendered as inert text in the table, not as markup. Documented behavior, not a
            // gap to "fix" - this is the correct/safe way to handle untrusted input, it just
            // means there's no client-side character-set validation to separately test.
            // =========================================
            test('TC_NO_0745: Verify a Category Name with special characters is accepted and rendered safely', async ({ page, blogCategoryPage }) => {
                const name = `QA <script>alert(1)</script> & "Special" ${Date.now()}`;

                await blogCategoryPage.createCategory(name, 'QA Meta Title Special');

                const row = blogCategoryPage.getCategoryRowByName(name);
                await expect(row).toBeVisible({ timeout: 10000 });
                // If the markup had been injected as real HTML rather than rendered as text,
                // this would have fired - confirming it stayed inert.
                let alertFired = false;
                page.once('dialog', () => { alertFired = true; });
                // Proving the dialog did NOT fire requires giving the page time to have fired it.
                // eslint-disable-next-line playwright/no-wait-for-timeout -- deliberate: proving a negative
                await page.waitForTimeout(1000);
                expect(alertFired).toBe(false);

                await blogCategoryPage.deleteCategory(name);
                await expect(row).toHaveCount(0, { timeout: 10000 });
            });
        });

        test.describe('Authors Tab', () => {

            // ========== TC_NO_0737 =====================
            // TC_NO_0737 = Verify the Save button is disabled while Author Name is empty and
            // becomes enabled once a name is entered
            // Priority   = Medium
            // Confirmed live 2026-07-29: Author uses a disabled-Save-button validation style,
            // notably different from Category's visible inline-error style for the same kind of
            // mandatory-field check - both are documented as this app's two distinct validation
            // patterns.
            // =========================================
            test('TC_NO_0737: Verify Save is disabled while Author Name is empty and enables once a name is entered', async ({ blogAuthorsPage }) => {
                await blogAuthorsPage.clickAddNewAuthor();

                await expect(blogAuthorsPage.getAuthorSaveButton()).toBeDisabled();

                await blogAuthorsPage.fillAuthorName('QA Explore Temp Author');
                await expect(blogAuthorsPage.getAuthorSaveButton()).toBeEnabled();

                await blogAuthorsPage.getAuthorCancelButton().click();
            });

            // ========== TC_NO_0746 =====================
            // TC_NO_0746 = Verify a whitespace-only Author Name keeps Save disabled, the same
            // as an empty name
            // Priority   = Medium
            // Confirmed live 2026-07-29: the field is trimmed before the enable check runs, so
            // spaces alone don't satisfy it - same "blank submit" family as TC_NO_0737, just
            // with whitespace instead of nothing.
            // =========================================
            test('TC_NO_0746: Verify a whitespace-only Author Name keeps Save disabled', async ({ blogAuthorsPage }) => {
                await blogAuthorsPage.clickAddNewAuthor();

                await blogAuthorsPage.fillAuthorName('   ');
                await expect(blogAuthorsPage.getAuthorSaveButton()).toBeDisabled();

                await blogAuthorsPage.getAuthorCancelButton().click();
            });

            // ========== TC_NO_0747 =====================
            // TC_NO_0747 = Verify a single-character Author Name is accepted - no minimum
            // length beyond non-blank is enforced
            // Priority   = Low
            // Confirmed live 2026-07-29: Author Name carries no minlength/maxlength attribute
            // at all - the only requirement is a non-blank (trimmed) value, per TC_NO_0737/
            // TC_NO_0746. Disposable fixture, cleaned up immediately after creation.
            // =========================================
            test('TC_NO_0747: Verify a single-character Author Name is accepted', async ({ blogAuthorsPage }) => {
                const name = 'Z';

                await blogAuthorsPage.createAuthor(name);
                await expect(blogAuthorsPage.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });

                await blogAuthorsPage.deleteAuthor(name);
                await expect(blogAuthorsPage.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
            });

            // ========== TC_NO_0748 =====================
            // TC_NO_0748 = Documented finding: a duplicate Author Name is silently accepted,
            // unlike Category's rejected duplicate (TC_NO_0744)
            // Priority   = Medium
            // Confirmed live 2026-07-29: creating a second author with the exact same name as
            // an existing one succeeds with no warning - both rows exist afterward with
            // identical names. This is the opposite of Category (which blocks on a slug
            // collision) and mirrors the Resellers/White Labels "duplicate accepted" pattern
            // documented elsewhere in this suite for Business Name/email - documented as
            // current behavior, not something to "fix" by adding client-side uniqueness
            // validation.
            // =========================================
            test('TC_NO_0748: Verify a duplicate Author Name is silently accepted', async ({ blogAuthorsPage }) => {
                const name = `QA Explore Dup Author ${Date.now()}`;

                await step('Create the first author', async () => {
                    await blogAuthorsPage.createAuthor(name);
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });
                });

                await step('Create a second author with the identical name', async () => {
                    await blogAuthorsPage.createAuthor(name);
                    await expect(blogAuthorsPage.getAuthorDialog()).toHaveCount(0, { timeout: 10000 });
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toHaveCount(2);
                });

                await step('Clean up both', async () => {
                    await blogAuthorsPage.deleteAuthor(name);
                    // Wait for the first row to actually leave the DOM before deleting the
                    // second - firing both deletes back-to-back risks the second click
                    // resolving against a stale reference to the row the first delete just
                    // removed, silently no-oping and leaving one duplicate behind.
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toHaveCount(1, { timeout: 10000 });
                    await blogAuthorsPage.deleteAuthor(name);
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });
        });
    });

});
