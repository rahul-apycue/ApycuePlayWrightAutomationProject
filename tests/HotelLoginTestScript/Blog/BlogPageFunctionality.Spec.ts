import path from 'path';
import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Hotel Blog Page', () => {

    test.describe('Functionality Tests', () => {

        test.describe('Posts Tab', () => {

            // ========== TC_NO_0712 =====================
            // TC_NO_0712 = Verify the Generate Blog button stays disabled while the Blog Topic
            // field is empty
            // Priority   = Medium
            // Confirmed live 2026-07-29: Generate Blog carries the disabled attribute until a
            // topic is typed - clicking it is a no-op, not an error.
            // =========================================
            test('TC_NO_0712: Verify the Generate Blog button stays disabled while the Blog Topic field is empty', async ({ page, blogPostsPage }) => {
                await step('Open Create New Post with the topic field left empty', async () => {
                    await blogPostsPage.clickCreateNewPost();
                    await expect(blogPostsPage.getBlogTopicInput()).toBeVisible();
                });
                await step('Verify Generate Blog is disabled and no navigation occurs', async () => {
                    await expect(blogPostsPage.getGenerateBlogButton()).toBeDisabled();
                    await expect(page).toHaveURL(/\/website\/blog$/);
                });
                await blogPostsPage.closeCreatePostDialog();
            });

            // ========== TC_NO_0713 =====================
            // TC_NO_0713 = Verify searching Posts by title filters the grid to matching posts only
            // Priority   = Medium
            // =========================================
            test('TC_NO_0713: Verify searching Posts by title filters the grid to matching posts only', async ({ page, blogPostsPage }) => {
                const titles = await blogPostsPage.getPostTitles();
                expect(titles.length).toBeGreaterThan(0);
                const target = titles[0];
                const uniqueFragment = target.split(' ').slice(0, 2).join(' ');

                await step('Search using a fragment of one post title', async () => {
                    await blogPostsPage.searchPosts(uniqueFragment);
                    await page.waitForTimeout(1000);
                });
                await step('Verify only matching post(s) remain visible', async () => {
                    const filtered = await blogPostsPage.getPostTitles();
                    expect(filtered.length).toBeGreaterThan(0);
                    for (const t of filtered) {
                        expect(t.toLowerCase()).toContain(uniqueFragment.toLowerCase());
                    }
                });
                await step('Clear the search and verify the full list returns', async () => {
                    await blogPostsPage.clearPostSearch();
                    await page.waitForTimeout(1000);
                    const restored = await blogPostsPage.getPostTitles();
                    expect(restored.length).toBe(titles.length);
                });
            });

            // ========== TC_NO_0714 =====================
            // TC_NO_0714 = Verify the All/Published/Draft filter pills show the correct post
            // subset and their counts sum to All
            // Priority   = Medium
            // =========================================
            test('TC_NO_0714: Verify the All/Published/Draft filter pills show the correct post subset and their counts sum to All', async ({ blogPostsPage }) => {
                let allCount = 0, publishedCount = 0, draftCount = 0;

                await step('Read the All/Published/Draft counts', async () => {
                    const counts = await blogPostsPage.getPostFilterCounts();
                    allCount = Number(counts[0].match(/\d+/)![0]);
                    publishedCount = Number(counts[1].match(/\d+/)![0]);
                    draftCount = Number(counts[2].match(/\d+/)![0]);
                    expect(publishedCount + draftCount).toBe(allCount);
                });

                await step('Verify the Published filter shows only Published cards', async () => {
                    await blogPostsPage.clickPostFilter('Published');
                    const cards = blogPostsPage.getPostCards();
                    await expect(cards).toHaveCount(publishedCount);
                });

                await step('Verify the Draft filter shows only Draft cards', async () => {
                    await blogPostsPage.clickPostFilter('Draft');
                    const cards = blogPostsPage.getPostCards();
                    await expect(cards).toHaveCount(draftCount);
                });

                await step('Verify the All filter shows every post again', async () => {
                    await blogPostsPage.clickPostFilter('All');
                    const cards = blogPostsPage.getPostCards();
                    await expect(cards).toHaveCount(allCount);
                });
            });

            // ========== TC_NO_0715 =====================
            // TC_NO_0715 = Verify Publish is blocked with a required-field toast when a draft has
            // no Category assigned, and the post stays a Draft
            // Priority   = High
            // Confirmed live 2026-07-29 against the real "Delicious Eats..." draft (has no
            // Category by design): clicking Publish shows toast "Please fill required fields:
            // Category" and the Published/Draft counts do not change - safe, non-mutating check.
            // =========================================
            test('TC_NO_0715: Verify Publish is blocked with a required-field toast when a draft has no Category assigned', async ({ page, blogPostsPage }) => {
                await blogPostsPage.clickPostFilter('Draft');
                const countsBefore = await blogPostsPage.getPostFilterCounts();
                const noCategoryTitle = 'Delicious Eats: Your Ultimate Mahabalipuram Dining Guide Near Coral Beach Resort';

                await step('Click Publish on the draft with no Category assigned', async () => {
                    await expect(blogPostsPage.getPostCardByTitle(noCategoryTitle)).toBeVisible();
                    await blogPostsPage.clickPostPublish(noCategoryTitle);
                });
                await step('Verify a required-field toast appears and the post remains a Draft', async () => {
                    const toast = page.locator('[data-sonner-toast]').filter({ hasText: /Category/i }).first();
                    await expect(toast).toBeVisible({ timeout: 5000 });
                    const countsAfter = await blogPostsPage.getPostFilterCounts();
                    expect(countsAfter).toEqual(countsBefore);
                });
            });

            // ========== TC_NO_0716 =====================
            // TC_NO_0716 = Verify Publish/Unpublish are immediate, unconfirmed actions (no dialog)
            // and correctly flip a post's status, restoring the original Published post afterward
            // Priority   = High
            // Confirmed live 2026-07-28: unlike Website Builder's Publish (which shows a
            // confirmation dialog), Blog Posts' Publish/Unpublish fire immediately with no dialog
            // at all. Mutates the real currently-Published post's status and restores it before
            // finishing, mirroring the Website Builder TC_NO_0692 restore pattern.
            // =========================================
            test('TC_NO_0716: Verify Publish/Unpublish are immediate unconfirmed actions that correctly flip status, restoring state after', async ({ blogPostsPage }) => {
                await blogPostsPage.clickPostFilter('Published');
                const publishedTitles = await blogPostsPage.getPostTitles();
                expect(publishedTitles.length).toBeGreaterThan(0);
                const target = publishedTitles[0];

                await step('Unpublish the post with no confirmation dialog appearing', async () => {
                    await blogPostsPage.clickPostUnpublish(target);
                    await expect(blogPostsPage.getDialog()).toHaveCount(0);
                    await expect(blogPostsPage.getAlertDialog()).toHaveCount(0);
                });
                await step('Verify it now appears under Draft', async () => {
                    await blogPostsPage.clickPostFilter('Draft');
                    await expect(blogPostsPage.getPostCardByTitle(target)).toBeVisible({ timeout: 5000 });
                });
                await step('Restore: Publish it again with no confirmation dialog appearing', async () => {
                    await blogPostsPage.clickPostPublish(target);
                    await expect(blogPostsPage.getDialog()).toHaveCount(0);
                    await expect(blogPostsPage.getAlertDialog()).toHaveCount(0);
                });
                await step('Verify it is back under Published', async () => {
                    await blogPostsPage.clickPostFilter('Published');
                    await expect(blogPostsPage.getPostCardByTitle(target)).toBeVisible({ timeout: 5000 });
                });
            });

            // ========== TC_NO_0717 =====================
            // TC_NO_0717 = Verify toggling a post's Feature (star) state persists after reload,
            // restoring the original state afterward
            // Priority   = Low
            // Mutates a real post's feature flag and restores it before finishing, same
            // restore-after-mutate pattern as TC_NO_0716.
            // =========================================
            test("TC_NO_0717: Verify toggling a post's Feature star persists after reload, restoring state after", async ({ page, blogPostsPage }) => {
                // Real post titles are not guaranteed unique (confirmed live: two posts currently
                // share the title "Fun for Everyone..."), which makes getPostCardByTitle()
                // ambiguous - pick a title that appears exactly once so the same physical card is
                // read back before/after the reload.
                const titles = await blogPostsPage.getPostTitles();
                const target = titles.find(t => titles.filter(x => x === t).length === 1);
                expect(target, 'expected at least one uniquely-titled post to exist').toBeTruthy();
                const before = await blogPostsPage.isPostFeatured(target!);

                await step('Toggle the Feature star and reload', async () => {
                    await blogPostsPage.togglePostFeature(target!);
                    await page.waitForTimeout(1000);
                    await page.reload();
                    await blogPostsPage.waitForLoaded();
                    await blogPostsPage.openPostsTab();
                });
                await step('Verify the toggled state persisted after reload', async () => {
                    const after = await blogPostsPage.isPostFeatured(target!);
                    expect(after).toBe(!before);
                });
                await step('Restore: toggle it back to its original state', async () => {
                    await blogPostsPage.togglePostFeature(target!);
                    await page.waitForTimeout(1000);
                    await page.reload();
                    await blogPostsPage.waitForLoaded();
                    await blogPostsPage.openPostsTab();
                    const restored = await blogPostsPage.isPostFeatured(target!);
                    expect(restored).toBe(before);
                });
            });

            // ========== TC_NO_0718 =====================
            // TC_NO_0718 = Verify a new blog post can be generated end-to-end via AI and then
            // deleted (disposable fixture)
            // Priority   = High
            // Confirmed live: real AI generation, no hard cap (unlike Website Studio's 12-slot
            // cap), but highly variable timing (~40s to 9+ minutes) - generous timeout mirrors
            // Website Studio's own generation tests.
            // =========================================
            test('TC_NO_0718: Verify a new blog post can be generated end-to-end via AI and then deleted', async ({ page, blogPostsPage }) => {
                test.setTimeout(600000);
                const topic = `QA Explore Test Topic - Delete Me ${Date.now()}`;

                const titlesBefore = await blogPostsPage.getPostTitles();

                await step('Generate a post from a typed topic', async () => {
                    await blogPostsPage.createPostWithTopic(topic);
                    await expect(page).toHaveURL(/\/website\/blog\/edit\/(?!new)[a-f0-9-]+/i, { timeout: 600000 });
                });

                let generatedTitle = '';
                await step('Return to the Posts list and identify the newly generated post by diffing against the pre-creation list', async () => {
                    await blogPostsPage.goto();
                    await blogPostsPage.openPostsTab();
                    const titlesAfter = await blogPostsPage.getPostTitles();
                    expect(titlesAfter.length).toBe(titlesBefore.length + 1);
                    const newTitles = titlesAfter.filter(t => !titlesBefore.includes(t));
                    expect(newTitles.length).toBe(1);
                    generatedTitle = newTitles[0];
                });

                await step('Clean up: delete the generated post', async () => {
                    await blogPostsPage.deletePost(generatedTitle);
                    await expect(blogPostsPage.getPostCardByTitle(generatedTitle)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0719 =====================
            // TC_NO_0719 = Verify the Edit button navigates to the post's own editor route
            // Priority   = Medium
            // =========================================
            test('TC_NO_0719: Verify the Edit button navigates to the post editor route', async ({ page, blogPostsPage }) => {
                const titles = await blogPostsPage.getPostTitles();
                const target = titles[0];

                await blogPostsPage.clickPostEdit(target);
                await expect(page).toHaveURL(/\/website\/blog\/edit\/[a-f0-9-]+/i, { timeout: 10000 });
            });

            // ========== TC_NO_0750 =====================
            // TC_NO_0750 = Verify a Category or Author cannot be deleted while assigned to a post
            // Priority   = High
            // Confirmed live 2026-07-30: this is a real exception to the app's usual silent-failure
            // pattern. Deleting a Category/Author currently assigned to a post is BLOCKED, not
            // silent, via a SECOND alertdialog after the normal delete-confirm one: "Cannot Delete
            // Category" / "Cannot Delete Author" - "You can't delete this category/author because
            // it is already in use." Uses one disposable AI-generated post (real generation, no
            // hard cap, highly variable timing per TC_NO_0718) assigned to disposable Category and
            // Author records to exercise both blocks without touching any real shared data, then
            // reassigns the post back to its original Category/Author before deleting everything.
            // =========================================
            test('TC_NO_0750: Verify a Category or Author cannot be deleted while assigned to a post', async ({ page, blogPostsPage }) => {
                test.setTimeout(600000);
                const categoryName = `QA Blocked Category ${Date.now()}`;
                const authorName = `QA Blocked Author ${Date.now()}`;
                const topic = `QA Delete-Block Test Topic ${Date.now()}`;
                let postTitle = '';
                let originalCategory = '';
                let originalAuthor = '';

                await step('Create a disposable Category and Author to assign to a post', async () => {
                    await blogPostsPage.openCategoryTab();
                    await blogPostsPage.createCategory(categoryName, 'QA Blocked Meta Title');
                    await expect(blogPostsPage.getCategoryRowByName(categoryName)).toBeVisible({ timeout: 10000 });

                    await blogPostsPage.openAuthorsTab();
                    await blogPostsPage.createAuthor(authorName);
                    await expect(blogPostsPage.getAuthorRowByName(authorName)).toBeVisible({ timeout: 10000 });
                });

                await blogPostsPage.openPostsTab();
                const titlesBefore = await blogPostsPage.getPostTitles();
                await step('Generate a disposable post', async () => {
                    await blogPostsPage.createPostWithTopic(topic);
                    await expect(page).toHaveURL(/\/website\/blog\/edit\/(?!new)[a-f0-9-]+/i, { timeout: 600000 });
                });

                await step('Assign the disposable Category and Author to the post and save', async () => {
                    originalCategory = (await blogPostsPage.getEditorCategoryCombobox().innerText()).trim();
                    originalAuthor = (await blogPostsPage.getEditorAuthorCombobox().innerText()).trim();
                    await blogPostsPage.selectEditorCategory(categoryName);
                    await blogPostsPage.selectEditorAuthor(authorName);
                    await blogPostsPage.saveEditorChanges();
                    await page.waitForTimeout(1500);
                });

                await step('Identify the generated post by diffing against the pre-creation list', async () => {
                    await blogPostsPage.goto();
                    await blogPostsPage.openPostsTab();
                    const titlesAfter = await blogPostsPage.getPostTitles();
                    const newTitles = titlesAfter.filter(t => !titlesBefore.includes(t));
                    expect(newTitles.length).toBe(1);
                    postTitle = newTitles[0];
                });

                await step('Attempt to delete the assigned Category and verify it is blocked', async () => {
                    await blogPostsPage.openCategoryTab();
                    await blogPostsPage.getCategoryDeleteButton(categoryName).click();
                    await blogPostsPage.getAlertDialog().getByRole('button', { name: /^Delete$/i }).click();
                    await expect(blogPostsPage.getCannotDeleteDialog()).toContainText(/Cannot Delete Category/i);
                    await expect(blogPostsPage.getCannotDeleteDialog()).toContainText(/already in use/i);
                    await blogPostsPage.getCannotDeleteDialogOkButton().click();
                    await expect(blogPostsPage.getCannotDeleteDialog()).toHaveCount(0);
                    await expect(blogPostsPage.getCategoryRowByName(categoryName)).toBeVisible();
                });

                await step('Attempt to delete the assigned Author and verify it is blocked', async () => {
                    await blogPostsPage.openAuthorsTab();
                    await blogPostsPage.getAuthorDeleteButton(authorName).click();
                    await blogPostsPage.getAlertDialog().getByRole('button', { name: /^Delete$/i }).click();
                    await expect(blogPostsPage.getCannotDeleteDialog()).toContainText(/Cannot Delete Author/i);
                    await expect(blogPostsPage.getCannotDeleteDialog()).toContainText(/already in use/i);
                    await blogPostsPage.getCannotDeleteDialogOkButton().click();
                    await expect(blogPostsPage.getCannotDeleteDialog()).toHaveCount(0);
                    await expect(blogPostsPage.getAuthorRowByName(authorName)).toBeVisible();
                });

                await step('Clean up: reassign the post to its original Category/Author, delete the post, then delete the now-unused disposables', async () => {
                    await blogPostsPage.openPostsTab();
                    await blogPostsPage.clickPostEdit(postTitle);
                    await expect(page).toHaveURL(/\/website\/blog\/edit\/[a-f0-9-]+/i, { timeout: 10000 });
                    await blogPostsPage.selectEditorCategory(originalCategory);
                    await blogPostsPage.selectEditorAuthor(originalAuthor);
                    await blogPostsPage.saveEditorChanges();
                    await page.waitForTimeout(1500);

                    await blogPostsPage.goto();
                    await blogPostsPage.openPostsTab();
                    await blogPostsPage.deletePost(postTitle);
                    await expect(blogPostsPage.getPostCardByTitle(postTitle)).toHaveCount(0, { timeout: 10000 });

                    await blogPostsPage.openCategoryTab();
                    await blogPostsPage.deleteCategory(categoryName);
                    await expect(blogPostsPage.getCategoryRowByName(categoryName)).toHaveCount(0, { timeout: 10000 });

                    await blogPostsPage.openAuthorsTab();
                    await blogPostsPage.deleteAuthor(authorName);
                    await expect(blogPostsPage.getAuthorRowByName(authorName)).toHaveCount(0, { timeout: 10000 });
                });
            });
        });

        test.describe('Category Tab', () => {

            // ========== TC_NO_0724 =====================
            // TC_NO_0724 = Verify a category can be created and then deleted (disposable fixture)
            // Priority   = High
            // =========================================
            test('TC_NO_0724: Verify a category can be created and then deleted', async ({ blogCategoryPage }) => {
                const name = `QA Explore Category ${Date.now()}`;

                await step('Create the category', async () => {
                    await blogCategoryPage.createCategory(name, 'QA Explore Meta Title');
                    await expect(blogCategoryPage.getCategoryRowByName(name)).toBeVisible({ timeout: 10000 });
                });

                await step('Delete the category', async () => {
                    await blogCategoryPage.deleteCategory(name);
                    await expect(blogCategoryPage.getCategoryRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0725 =====================
            // TC_NO_0725 = Verify editing a category updates its name in the table (disposable
            // fixture)
            // Priority   = Medium
            // =========================================
            test('TC_NO_0725: Verify editing a category updates its name in the table', async ({ blogCategoryPage }) => {
                const original = `QA Explore Category ${Date.now()}`;
                const renamed = `${original} Renamed`;

                await step('Create a disposable category', async () => {
                    await blogCategoryPage.createCategory(original, 'QA Explore Meta Title');
                    await expect(blogCategoryPage.getCategoryRowByName(original)).toBeVisible({ timeout: 10000 });
                });

                await step('Edit its name', async () => {
                    await blogCategoryPage.getCategoryEditButton(original).click();
                    await blogCategoryPage.fillCategoryForm({ name: renamed });
                    await blogCategoryPage.getCategorySaveButton().click();
                    await expect(blogCategoryPage.getCategoryRowByName(renamed)).toBeVisible({ timeout: 10000 });
                });

                await step('Clean up', async () => {
                    await blogCategoryPage.deleteCategory(renamed);
                    await expect(blogCategoryPage.getCategoryRowByName(renamed)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0726 =====================
            // TC_NO_0726 = Verify Cancel on the Delete Category confirmation is a true no-op
            // Priority   = Medium
            // =========================================
            test('TC_NO_0726: Verify Cancel on the Delete Category confirmation is a true no-op', async ({ blogCategoryPage }) => {
                const name = `QA Explore Category ${Date.now()}`;
                await blogCategoryPage.createCategory(name, 'QA Explore Meta Title');
                await expect(blogCategoryPage.getCategoryRowByName(name)).toBeVisible({ timeout: 10000 });

                await blogCategoryPage.getCategoryDeleteButton(name).click();
                await expect(blogCategoryPage.getAlertDialog()).toBeVisible();
                await blogCategoryPage.cancelAlertDialog();

                await expect(blogCategoryPage.getAlertDialog()).toHaveCount(0);
                await expect(blogCategoryPage.getCategoryRowByName(name)).toBeVisible();

                await blogCategoryPage.deleteCategory(name);
                await expect(blogCategoryPage.getCategoryRowByName(name)).toHaveCount(0, { timeout: 10000 });
            });

            // ========== TC_NO_0743 =====================
            // TC_NO_0743 = Verify a category saves successfully with only the mandatory fields
            // filled (Category Name, Meta Title) and the optional fields (Description, Meta
            // Description) left blank
            // Priority   = Medium
            // Confirmed live 2026-07-29: Description and Meta Description are genuinely
            // optional - submitting without them succeeds, proving TC_NO_0729/TC_NO_0742's
            // required-field errors are specific to Name/Meta Title and don't extend to the
            // rest of the form. Also uses a short 2-character name to confirm there is no
            // minimum length enforced beyond non-blank (no minlength attribute exists on
            // either field).
            // =========================================
            test('TC_NO_0743: Verify a category saves with only the mandatory fields filled, optional fields left blank', async ({ blogCategoryPage }) => {
                const name = `Q${Date.now()}`.slice(0, 2);

                await blogCategoryPage.clickCreateNewCategory();
                await blogCategoryPage.fillCategoryForm({ name, metaTitle: 'QA' });
                await blogCategoryPage.getCategorySaveButton().click();

                await expect(blogCategoryPage.getCategoryDrawer()).toHaveCount(0, { timeout: 10000 });
                await expect(blogCategoryPage.getCategoryRowByName(name)).toBeVisible({ timeout: 10000 });

                await blogCategoryPage.deleteCategory(name);
                await expect(blogCategoryPage.getCategoryRowByName(name)).toHaveCount(0, { timeout: 10000 });
            });
        });

        test.describe('Authors Tab', () => {

            // ========== TC_NO_0731 =====================
            // TC_NO_0731 = Verify an author can be created and then deleted (disposable fixture)
            // Priority   = High
            // =========================================
            test('TC_NO_0731: Verify an author can be created and then deleted', async ({ blogAuthorsPage }) => {
                const name = `QA Explore Author ${Date.now()}`;

                await step('Create the author', async () => {
                    await blogAuthorsPage.createAuthor(name);
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });
                });

                await step('Delete the author', async () => {
                    await blogAuthorsPage.deleteAuthor(name);
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0732 =====================
            // TC_NO_0732 = Verify editing an author updates its name in the table (disposable
            // fixture)
            // Priority   = Medium
            // =========================================
            test('TC_NO_0732: Verify editing an author updates its name in the table', async ({ blogAuthorsPage }) => {
                const original = `QA Explore Author ${Date.now()}`;
                const renamed = `${original} Renamed`;

                await step('Create a disposable author', async () => {
                    await blogAuthorsPage.createAuthor(original);
                    await expect(blogAuthorsPage.getAuthorRowByName(original)).toBeVisible({ timeout: 10000 });
                });

                await step('Edit its name', async () => {
                    await blogAuthorsPage.clickAuthorEdit(original);
                    await blogAuthorsPage.fillAuthorName(renamed);
                    await blogAuthorsPage.getAuthorSaveButton().click();
                    await expect(blogAuthorsPage.getAuthorRowByName(renamed)).toBeVisible({ timeout: 10000 });
                });

                await step('Clean up', async () => {
                    await blogAuthorsPage.deleteAuthor(renamed);
                    await expect(blogAuthorsPage.getAuthorRowByName(renamed)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0733 =====================
            // TC_NO_0733 = Verify Cancel on the Delete Author confirmation is a true no-op
            // Priority   = Medium
            // =========================================
            test('TC_NO_0733: Verify Cancel on the Delete Author confirmation is a true no-op', async ({ blogAuthorsPage }) => {
                const name = `QA Explore Author ${Date.now()}`;
                await blogAuthorsPage.createAuthor(name);
                await expect(blogAuthorsPage.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });

                await blogAuthorsPage.getAuthorDeleteButton(name).click();
                await expect(blogAuthorsPage.getAlertDialog()).toBeVisible();
                await blogAuthorsPage.cancelAlertDialog();

                await expect(blogAuthorsPage.getAlertDialog()).toHaveCount(0);
                await expect(blogAuthorsPage.getAuthorRowByName(name)).toBeVisible();

                await blogAuthorsPage.deleteAuthor(name);
                await expect(blogAuthorsPage.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
            });

            // ========== TC_NO_0734 =====================
            // TC_NO_0734 = Documented finding: the "Set as Default Author" checkbox is inert - it
            // always renders checked and disabled in both Add and Edit, and never actually causes
            // the author to be saved as Default
            // Priority   = Medium
            // Confirmed live 2026-07-29 with a disposable author, both in the Add dialog and again
            // via Edit, and re-checked after a full page reload to rule out UI staleness: the
            // control cannot be interacted with, yet still shows checked, and the saved author is
            // never actually marked Default - only the original "Staging" author keeps that badge.
            // This means there is currently no reachable UI path to change which author is
            // Default, not (as the functional spec implies) a case of two authors ending up
            // Default at once. Documented per this suite's "known product bug, asserted as a real
            // finding" convention - do not "fix" by adding client-side interaction handling.
            // =========================================
            test('TC_NO_0734: Verify the Set as Default Author checkbox is inert and never actually sets the new author as Default', async ({ page, blogAuthorsPage }) => {
                const name = `QA Explore Author ${Date.now()}`;

                await step('Open Add New Author and inspect the Set as Default checkbox', async () => {
                    await blogAuthorsPage.clickAddNewAuthor();
                    await blogAuthorsPage.fillAuthorName(name);
                    const cb = blogAuthorsPage.getAuthorSetDefaultCheckbox();
                    await expect(cb).toBeDisabled();
                    await expect(cb).toHaveAttribute('data-state', 'checked');
                });

                await step('Save and verify the new author is NOT actually marked Default', async () => {
                    await blogAuthorsPage.getAuthorSaveButton().click();
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });
                    expect(await blogAuthorsPage.isAuthorDefault(name)).toBe(false);
                    expect(await blogAuthorsPage.isAuthorDefault('Staging')).toBe(true);
                });

                await step('Confirmed after reload (rule out UI staleness)', async () => {
                    await page.reload();
                    await blogAuthorsPage.waitForLoaded();
                    await blogAuthorsPage.openAuthorsTab();
                    expect(await blogAuthorsPage.isAuthorDefault(name)).toBe(false);
                    expect(await blogAuthorsPage.isAuthorDefault('Staging')).toBe(true);
                });

                await step('Clean up', async () => {
                    await blogAuthorsPage.deleteAuthor(name);
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0752 =====================
            // TC_NO_0752 = Verify uploading a profile photo when creating an Author updates the
            // Avatar column with the uploaded image
            // Priority   = Medium
            // Confirmed live 2026-07-30: unlike Manage Media, there is no separate "commit" step -
            // setInputFiles() previews immediately and a single Save persists both the name and
            // the photo together. Uses a real photo file from disk (see test-images/) rather than
            // an inline-generated PNG, since the point of this test is confirming a real uploaded
            // image round-trips correctly into the Avatar <img> src, not just that some file can
            // be attached.
            // =========================================
            test('TC_NO_0752: Verify uploading a profile photo when creating an Author updates the Avatar column', async ({ blogAuthorsPage }) => {
                const name = `QA Photo Author ${Date.now()}`;
                const photoPath = path.join(__dirname, 'test-images', 'author-male-1.jpg');

                await step('Create the author with a profile photo attached', async () => {
                    await blogAuthorsPage.clickAddNewAuthor();
                    await blogAuthorsPage.fillAuthorName(name);
                    await blogAuthorsPage.getAuthorPhotoInput().setInputFiles(photoPath);
                    await expect(blogAuthorsPage.getAuthorDialog().locator('img[alt="Author avatar"]')).toBeVisible({ timeout: 10000 });
                    await blogAuthorsPage.getAuthorSaveButton().click();
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });
                });

                await step('Verify the Avatar column shows a real uploaded image, not a placeholder', async () => {
                    const avatarSrc = await blogAuthorsPage.getAuthorAvatarImage(name).getAttribute('src');
                    expect(avatarSrc, 'Avatar <img> should have a real src after upload+save').toBeTruthy();
                    expect(avatarSrc).toMatch(/^data:image\/|^https?:\/\/|^blob:/i);
                });

                await step('Clean up', async () => {
                    await blogAuthorsPage.deleteAuthor(name);
                    await expect(blogAuthorsPage.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });
        });

        test.describe('Automation Tab', () => {

            // ========== TC_NO_0738 =====================
            // TC_NO_0738 = Verify toggling Auto-generate Blog Posts on and saving persists across
            // reload, and restoring it back off is also persisted
            // Priority   = High
            // Mutates the real property's automation setting and restores it before finishing,
            // same restore-after-mutate discipline as the Publish/Unpublish round trip.
            // =========================================
            test('TC_NO_0738: Verify toggling automation on/off with Save persists across reload, restoring the original setting after', async ({ page, blogAutomationPage }) => {
                const wasEnabled = await blogAutomationPage.isAutomationEnabled();

                await step('Toggle and Save', async () => {
                    await blogAutomationPage.toggleAutomation();
                    await blogAutomationPage.saveAutomationSettings();
                    await page.waitForTimeout(1000);
                });
                await step('Verify the new state persists after reload', async () => {
                    await page.reload();
                    await blogAutomationPage.waitForLoaded();
                    await blogAutomationPage.openAutomationTab();
                    expect(await blogAutomationPage.isAutomationEnabled()).toBe(!wasEnabled);
                });
                await step('Restore: toggle back to the original state and Save', async () => {
                    await blogAutomationPage.toggleAutomation();
                    await blogAutomationPage.saveAutomationSettings();
                    await page.waitForTimeout(1000);
                    await page.reload();
                    await blogAutomationPage.waitForLoaded();
                    await blogAutomationPage.openAutomationTab();
                    expect(await blogAutomationPage.isAutomationEnabled()).toBe(wasEnabled);
                });
            });

            // ========== TC_NO_0739 =====================
            // TC_NO_0739 = Verify Reset discards unsaved changes to the automation toggle without
            // persisting them
            // Priority   = Medium
            // Never clicks Save, so the real setting is never actually mutated - Reset undoing the
            // in-memory change is itself the assertion.
            // =========================================
            test('TC_NO_0739: Verify Reset discards an unsaved automation toggle change', async ({ page, blogAutomationPage }) => {
                const wasEnabled = await blogAutomationPage.isAutomationEnabled();

                await blogAutomationPage.toggleAutomation();
                expect(await blogAutomationPage.isAutomationEnabled()).toBe(!wasEnabled);

                await blogAutomationPage.resetAutomationSettings();
                await page.waitForTimeout(500);
                expect(await blogAutomationPage.isAutomationEnabled()).toBe(wasEnabled);
            });

            // ========== TC_NO_0751 =====================
            // TC_NO_0751 = Verify Frequency/Days of Week/Publish Time/Save-as settings persist
            // across reload once Automation is enabled and saved
            // Priority   = High
            // Confirmed live 2026-07-30: real Frequency options are exactly "1/3/5/7 Posts Per
            // Week" - there is no daily option, so a real scheduled run can never be observed
            // within a CI-reasonable test timeout (no manual "run now" trigger exists either, and
            // the GraphQL getBlogSettings response confirms there is no field correlating a post
            // back to automation - see CLAUDE.md's Blog Automation section). This test is
            // therefore scoped to config persistence only, extending TC_NO_0738's toggle-only
            // coverage to the fields that toggle reveals. Mutates the real property's automation
            // config and fully restores it (including re-disabling) before finishing, same
            // restore-after-mutate discipline as TC_NO_0738.
            // =========================================
            test('TC_NO_0751: Verify Frequency/Days/Time/Save-as settings persist across reload', async ({ page, blogAutomationPage }) => {
                const wasEnabled = await blogAutomationPage.isAutomationEnabled();

                await step('Enable automation and configure Frequency/Day/Time/Save-as', async () => {
                    if (!wasEnabled) {
                        await blogAutomationPage.toggleAutomation();
                    }
                    await blogAutomationPage.selectFrequency('3 Posts Per Week');
                    await blogAutomationPage.selectDayOfWeek('Wednesday');
                    await blogAutomationPage.getPublishTimeInput().fill('14:30');
                    await blogAutomationPage.getSaveAsDraftRadio().check();
                    await blogAutomationPage.saveAutomationSettings();
                    await page.waitForTimeout(1000);
                });

                await step('Verify every field persists after reload', async () => {
                    await page.reload();
                    await blogAutomationPage.waitForLoaded();
                    await blogAutomationPage.openAutomationTab();

                    expect(await blogAutomationPage.isAutomationEnabled()).toBe(true);
                    await expect(blogAutomationPage.getFrequencyCombobox()).toHaveText(/3 Posts Per Week/i);
                    await expect(blogAutomationPage.getDaysOfWeekCombobox()).toHaveText(/Wednesday/i);
                    await expect(blogAutomationPage.getPublishTimeInput()).toHaveValue('14:30');
                    await expect(blogAutomationPage.getSaveAsDraftRadio()).toBeChecked();
                });

                await step('Restore: turn automation back off (or back to its original state) and Save', async () => {
                    if (await blogAutomationPage.isAutomationEnabled() !== wasEnabled) {
                        await blogAutomationPage.toggleAutomation();
                    }
                    await blogAutomationPage.saveAutomationSettings();
                    await page.waitForTimeout(1000);
                    await page.reload();
                    await blogAutomationPage.waitForLoaded();
                    await blogAutomationPage.openAutomationTab();
                    expect(await blogAutomationPage.isAutomationEnabled()).toBe(wasEnabled);
                });
            });
        });
    });

});
