import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { BlogPage } from '../../../pages/HotelPages/Blog/BlogPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Blog Page', () => {

    test.describe('Functionality Tests', () => {

        test.describe('Posts Tab', () => {

            let loginPage: HotelLoginPage;
            let dashboardPage: HotelDashboardPage;
            let blog: BlogPage;

            test.beforeEach(async ({ page }) => {
                loginPage = new HotelLoginPage(page);
                dashboardPage = new HotelDashboardPage(page);
                blog = new BlogPage(page);
                await test.step('Login with valid active admin credentials and open the Blog Posts tab', async () => {
                    await loginPage.goto();
                    await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
                    await expect(page).toHaveURL(/\/dashboard/);
                    await blog.goto();
                    await blog.openPostsTab();
                });
            });

            // ========== TC_NO_0712 =====================
            // TC_NO_0712 = Verify the Generate Blog button stays disabled while the Blog Topic
            // field is empty
            // Priority   = Medium
            // Confirmed live 2026-07-29: Generate Blog carries the disabled attribute until a
            // topic is typed - clicking it is a no-op, not an error.
            // =========================================
            test('TC_NO_0712: Verify the Generate Blog button stays disabled while the Blog Topic field is empty', async ({ page }) => {
                await test.step('Open Create New Post with the topic field left empty', async () => {
                    await blog.clickCreateNewPost();
                    await expect(blog.getBlogTopicInput()).toBeVisible();
                });
                await test.step('Verify Generate Blog is disabled and no navigation occurs', async () => {
                    await expect(blog.getGenerateBlogButton()).toBeDisabled();
                    await expect(page).toHaveURL(/\/website\/blog$/);
                });
                await blog.closeCreatePostDialog();
            });

            // ========== TC_NO_0713 =====================
            // TC_NO_0713 = Verify searching Posts by title filters the grid to matching posts only
            // Priority   = Medium
            // =========================================
            test('TC_NO_0713: Verify searching Posts by title filters the grid to matching posts only', async ({ page }) => {
                const titles = await blog.getPostTitles();
                expect(titles.length).toBeGreaterThan(0);
                const target = titles[0];
                const uniqueFragment = target.split(' ').slice(0, 2).join(' ');

                await test.step('Search using a fragment of one post title', async () => {
                    await blog.searchPosts(uniqueFragment);
                    await page.waitForTimeout(1000);
                });
                await test.step('Verify only matching post(s) remain visible', async () => {
                    const filtered = await blog.getPostTitles();
                    expect(filtered.length).toBeGreaterThan(0);
                    for (const t of filtered) {
                        expect(t.toLowerCase()).toContain(uniqueFragment.toLowerCase());
                    }
                });
                await test.step('Clear the search and verify the full list returns', async () => {
                    await blog.clearPostSearch();
                    await page.waitForTimeout(1000);
                    const restored = await blog.getPostTitles();
                    expect(restored.length).toBe(titles.length);
                });
            });

            // ========== TC_NO_0714 =====================
            // TC_NO_0714 = Verify the All/Published/Draft filter pills show the correct post
            // subset and their counts sum to All
            // Priority   = Medium
            // =========================================
            test('TC_NO_0714: Verify the All/Published/Draft filter pills show the correct post subset and their counts sum to All', async () => {
                let allCount = 0, publishedCount = 0, draftCount = 0;

                await test.step('Read the All/Published/Draft counts', async () => {
                    const counts = await blog.getPostFilterCounts();
                    allCount = Number(counts[0].match(/\d+/)![0]);
                    publishedCount = Number(counts[1].match(/\d+/)![0]);
                    draftCount = Number(counts[2].match(/\d+/)![0]);
                    expect(publishedCount + draftCount).toBe(allCount);
                });

                await test.step('Verify the Published filter shows only Published cards', async () => {
                    await blog.clickPostFilter('Published');
                    const cards = blog.getPostCards();
                    await expect(cards).toHaveCount(publishedCount);
                });

                await test.step('Verify the Draft filter shows only Draft cards', async () => {
                    await blog.clickPostFilter('Draft');
                    const cards = blog.getPostCards();
                    await expect(cards).toHaveCount(draftCount);
                });

                await test.step('Verify the All filter shows every post again', async () => {
                    await blog.clickPostFilter('All');
                    const cards = blog.getPostCards();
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
            test('TC_NO_0715: Verify Publish is blocked with a required-field toast when a draft has no Category assigned', async ({ page }) => {
                await blog.clickPostFilter('Draft');
                const countsBefore = await blog.getPostFilterCounts();
                const noCategoryTitle = 'Delicious Eats: Your Ultimate Mahabalipuram Dining Guide Near Coral Beach Resort';

                await test.step('Click Publish on the draft with no Category assigned', async () => {
                    await expect(blog.getPostCardByTitle(noCategoryTitle)).toBeVisible();
                    await blog.clickPostPublish(noCategoryTitle);
                });
                await test.step('Verify a required-field toast appears and the post remains a Draft', async () => {
                    const toast = page.locator('[data-sonner-toast]').filter({ hasText: /Category/i }).first();
                    await expect(toast).toBeVisible({ timeout: 5000 });
                    const countsAfter = await blog.getPostFilterCounts();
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
            test('TC_NO_0716: Verify Publish/Unpublish are immediate unconfirmed actions that correctly flip status, restoring state after', async () => {
                await blog.clickPostFilter('Published');
                const publishedTitles = await blog.getPostTitles();
                expect(publishedTitles.length).toBeGreaterThan(0);
                const target = publishedTitles[0];

                await test.step('Unpublish the post with no confirmation dialog appearing', async () => {
                    await blog.clickPostUnpublish(target);
                    await expect(blog.getDialog()).toHaveCount(0);
                    await expect(blog.getAlertDialog()).toHaveCount(0);
                });
                await test.step('Verify it now appears under Draft', async () => {
                    await blog.clickPostFilter('Draft');
                    await expect(blog.getPostCardByTitle(target)).toBeVisible({ timeout: 5000 });
                });
                await test.step('Restore: Publish it again with no confirmation dialog appearing', async () => {
                    await blog.clickPostPublish(target);
                    await expect(blog.getDialog()).toHaveCount(0);
                    await expect(blog.getAlertDialog()).toHaveCount(0);
                });
                await test.step('Verify it is back under Published', async () => {
                    await blog.clickPostFilter('Published');
                    await expect(blog.getPostCardByTitle(target)).toBeVisible({ timeout: 5000 });
                });
            });

            // ========== TC_NO_0717 =====================
            // TC_NO_0717 = Verify toggling a post's Feature (star) state persists after reload,
            // restoring the original state afterward
            // Priority   = Low
            // Mutates a real post's feature flag and restores it before finishing, same
            // restore-after-mutate pattern as TC_NO_0716.
            // =========================================
            test("TC_NO_0717: Verify toggling a post's Feature star persists after reload, restoring state after", async ({ page }) => {
                // Real post titles are not guaranteed unique (confirmed live: two posts currently
                // share the title "Fun for Everyone..."), which makes getPostCardByTitle()
                // ambiguous - pick a title that appears exactly once so the same physical card is
                // read back before/after the reload.
                const titles = await blog.getPostTitles();
                const target = titles.find(t => titles.filter(x => x === t).length === 1);
                expect(target, 'expected at least one uniquely-titled post to exist').toBeTruthy();
                const before = await blog.isPostFeatured(target!);

                await test.step('Toggle the Feature star and reload', async () => {
                    await blog.togglePostFeature(target!);
                    await page.waitForTimeout(1000);
                    await page.reload();
                    await blog.waitForLoaded();
                    await blog.openPostsTab();
                });
                await test.step('Verify the toggled state persisted after reload', async () => {
                    const after = await blog.isPostFeatured(target!);
                    expect(after).toBe(!before);
                });
                await test.step('Restore: toggle it back to its original state', async () => {
                    await blog.togglePostFeature(target!);
                    await page.waitForTimeout(1000);
                    await page.reload();
                    await blog.waitForLoaded();
                    await blog.openPostsTab();
                    const restored = await blog.isPostFeatured(target!);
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
            test('TC_NO_0718: Verify a new blog post can be generated end-to-end via AI and then deleted', async ({ page }) => {
                test.setTimeout(600000);
                const topic = `QA Explore Test Topic - Delete Me ${Date.now()}`;

                const titlesBefore = await blog.getPostTitles();

                await test.step('Generate a post from a typed topic', async () => {
                    await blog.createPostWithTopic(topic);
                    await expect(page).toHaveURL(/\/website\/blog\/edit\/(?!new)[a-f0-9-]+/i, { timeout: 600000 });
                });

                let generatedTitle = '';
                await test.step('Return to the Posts list and identify the newly generated post by diffing against the pre-creation list', async () => {
                    await blog.goto();
                    await blog.openPostsTab();
                    const titlesAfter = await blog.getPostTitles();
                    expect(titlesAfter.length).toBe(titlesBefore.length + 1);
                    const newTitles = titlesAfter.filter(t => !titlesBefore.includes(t));
                    expect(newTitles.length).toBe(1);
                    generatedTitle = newTitles[0];
                });

                await test.step('Clean up: delete the generated post', async () => {
                    await blog.deletePost(generatedTitle);
                    await expect(blog.getPostCardByTitle(generatedTitle)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0719 =====================
            // TC_NO_0719 = Verify the Edit button navigates to the post's own editor route
            // Priority   = Medium
            // =========================================
            test('TC_NO_0719: Verify the Edit button navigates to the post editor route', async ({ page }) => {
                const titles = await blog.getPostTitles();
                const target = titles[0];

                await blog.clickPostEdit(target);
                await expect(page).toHaveURL(/\/website\/blog\/edit\/[a-f0-9-]+/i, { timeout: 10000 });
            });
        });

        test.describe('Category Tab', () => {

            let loginPage: HotelLoginPage;
            let dashboardPage: HotelDashboardPage;
            let blog: BlogPage;

            test.beforeEach(async ({ page }) => {
                loginPage = new HotelLoginPage(page);
                dashboardPage = new HotelDashboardPage(page);
                blog = new BlogPage(page);
                await test.step('Login with valid active admin credentials and open the Blog Category tab', async () => {
                    await loginPage.goto();
                    await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
                    await expect(page).toHaveURL(/\/dashboard/);
                    await blog.goto();
                    await blog.openCategoryTab();
                });
            });

            // ========== TC_NO_0724 =====================
            // TC_NO_0724 = Verify a category can be created and then deleted (disposable fixture)
            // Priority   = High
            // =========================================
            test('TC_NO_0724: Verify a category can be created and then deleted', async () => {
                const name = `QA Explore Category ${Date.now()}`;

                await test.step('Create the category', async () => {
                    await blog.createCategory(name, 'QA Explore Meta Title');
                    await expect(blog.getCategoryRowByName(name)).toBeVisible({ timeout: 10000 });
                });

                await test.step('Delete the category', async () => {
                    await blog.deleteCategory(name);
                    await expect(blog.getCategoryRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0725 =====================
            // TC_NO_0725 = Verify editing a category updates its name in the table (disposable
            // fixture)
            // Priority   = Medium
            // =========================================
            test('TC_NO_0725: Verify editing a category updates its name in the table', async () => {
                const original = `QA Explore Category ${Date.now()}`;
                const renamed = `${original} Renamed`;

                await test.step('Create a disposable category', async () => {
                    await blog.createCategory(original, 'QA Explore Meta Title');
                    await expect(blog.getCategoryRowByName(original)).toBeVisible({ timeout: 10000 });
                });

                await test.step('Edit its name', async () => {
                    await blog.getCategoryEditButton(original).click();
                    await blog.fillCategoryForm({ name: renamed });
                    await blog.getCategorySaveButton().click();
                    await expect(blog.getCategoryRowByName(renamed)).toBeVisible({ timeout: 10000 });
                });

                await test.step('Clean up', async () => {
                    await blog.deleteCategory(renamed);
                    await expect(blog.getCategoryRowByName(renamed)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0726 =====================
            // TC_NO_0726 = Verify Cancel on the Delete Category confirmation is a true no-op
            // Priority   = Medium
            // =========================================
            test('TC_NO_0726: Verify Cancel on the Delete Category confirmation is a true no-op', async () => {
                const name = `QA Explore Category ${Date.now()}`;
                await blog.createCategory(name, 'QA Explore Meta Title');
                await expect(blog.getCategoryRowByName(name)).toBeVisible({ timeout: 10000 });

                await blog.getCategoryDeleteButton(name).click();
                await expect(blog.getAlertDialog()).toBeVisible();
                await blog.cancelAlertDialog();

                await expect(blog.getAlertDialog()).toHaveCount(0);
                await expect(blog.getCategoryRowByName(name)).toBeVisible();

                await blog.deleteCategory(name);
                await expect(blog.getCategoryRowByName(name)).toHaveCount(0, { timeout: 10000 });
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
            test('TC_NO_0743: Verify a category saves with only the mandatory fields filled, optional fields left blank', async () => {
                const name = `Q${Date.now()}`.slice(0, 2);

                await blog.clickCreateNewCategory();
                await blog.fillCategoryForm({ name, metaTitle: 'QA' });
                await blog.getCategorySaveButton().click();

                await expect(blog.getCategoryDrawer()).toHaveCount(0, { timeout: 10000 });
                await expect(blog.getCategoryRowByName(name)).toBeVisible({ timeout: 10000 });

                await blog.deleteCategory(name);
                await expect(blog.getCategoryRowByName(name)).toHaveCount(0, { timeout: 10000 });
            });
        });

        test.describe('Authors Tab', () => {

            let loginPage: HotelLoginPage;
            let dashboardPage: HotelDashboardPage;
            let blog: BlogPage;

            test.beforeEach(async ({ page }) => {
                loginPage = new HotelLoginPage(page);
                dashboardPage = new HotelDashboardPage(page);
                blog = new BlogPage(page);
                await test.step('Login with valid active admin credentials and open the Blog Authors tab', async () => {
                    await loginPage.goto();
                    await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
                    await expect(page).toHaveURL(/\/dashboard/);
                    await blog.goto();
                    await blog.openAuthorsTab();
                });
            });

            // ========== TC_NO_0731 =====================
            // TC_NO_0731 = Verify an author can be created and then deleted (disposable fixture)
            // Priority   = High
            // =========================================
            test('TC_NO_0731: Verify an author can be created and then deleted', async () => {
                const name = `QA Explore Author ${Date.now()}`;

                await test.step('Create the author', async () => {
                    await blog.createAuthor(name);
                    await expect(blog.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });
                });

                await test.step('Delete the author', async () => {
                    await blog.deleteAuthor(name);
                    await expect(blog.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0732 =====================
            // TC_NO_0732 = Verify editing an author updates its name in the table (disposable
            // fixture)
            // Priority   = Medium
            // =========================================
            test('TC_NO_0732: Verify editing an author updates its name in the table', async () => {
                const original = `QA Explore Author ${Date.now()}`;
                const renamed = `${original} Renamed`;

                await test.step('Create a disposable author', async () => {
                    await blog.createAuthor(original);
                    await expect(blog.getAuthorRowByName(original)).toBeVisible({ timeout: 10000 });
                });

                await test.step('Edit its name', async () => {
                    await blog.clickAuthorEdit(original);
                    await blog.fillAuthorName(renamed);
                    await blog.getAuthorSaveButton().click();
                    await expect(blog.getAuthorRowByName(renamed)).toBeVisible({ timeout: 10000 });
                });

                await test.step('Clean up', async () => {
                    await blog.deleteAuthor(renamed);
                    await expect(blog.getAuthorRowByName(renamed)).toHaveCount(0, { timeout: 10000 });
                });
            });

            // ========== TC_NO_0733 =====================
            // TC_NO_0733 = Verify Cancel on the Delete Author confirmation is a true no-op
            // Priority   = Medium
            // =========================================
            test('TC_NO_0733: Verify Cancel on the Delete Author confirmation is a true no-op', async () => {
                const name = `QA Explore Author ${Date.now()}`;
                await blog.createAuthor(name);
                await expect(blog.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });

                await blog.getAuthorDeleteButton(name).click();
                await expect(blog.getAlertDialog()).toBeVisible();
                await blog.cancelAlertDialog();

                await expect(blog.getAlertDialog()).toHaveCount(0);
                await expect(blog.getAuthorRowByName(name)).toBeVisible();

                await blog.deleteAuthor(name);
                await expect(blog.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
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
            test('TC_NO_0734: Verify the Set as Default Author checkbox is inert and never actually sets the new author as Default', async ({ page }) => {
                const name = `QA Explore Author ${Date.now()}`;

                await test.step('Open Add New Author and inspect the Set as Default checkbox', async () => {
                    await blog.clickAddNewAuthor();
                    await blog.fillAuthorName(name);
                    const cb = blog.getAuthorSetDefaultCheckbox();
                    await expect(cb).toBeDisabled();
                    await expect(cb).toHaveAttribute('data-state', 'checked');
                });

                await test.step('Save and verify the new author is NOT actually marked Default', async () => {
                    await blog.getAuthorSaveButton().click();
                    await expect(blog.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });
                    expect(await blog.isAuthorDefault(name)).toBe(false);
                    expect(await blog.isAuthorDefault('Staging')).toBe(true);
                });

                await test.step('Confirmed after reload (rule out UI staleness)', async () => {
                    await page.reload();
                    await blog.waitForLoaded();
                    await blog.openAuthorsTab();
                    expect(await blog.isAuthorDefault(name)).toBe(false);
                    expect(await blog.isAuthorDefault('Staging')).toBe(true);
                });

                await test.step('Clean up', async () => {
                    await blog.deleteAuthor(name);
                    await expect(blog.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });
        });

        test.describe('Automation Tab', () => {

            let loginPage: HotelLoginPage;
            let dashboardPage: HotelDashboardPage;
            let blog: BlogPage;

            test.beforeEach(async ({ page }) => {
                loginPage = new HotelLoginPage(page);
                dashboardPage = new HotelDashboardPage(page);
                blog = new BlogPage(page);
                await test.step('Login with valid active admin credentials and open the Blog Automation tab', async () => {
                    await loginPage.goto();
                    await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
                    await expect(page).toHaveURL(/\/dashboard/);
                    await blog.goto();
                    await blog.openAutomationTab();
                });
            });

            // ========== TC_NO_0738 =====================
            // TC_NO_0738 = Verify toggling Auto-generate Blog Posts on and saving persists across
            // reload, and restoring it back off is also persisted
            // Priority   = High
            // Mutates the real property's automation setting and restores it before finishing,
            // same restore-after-mutate discipline as the Publish/Unpublish round trip.
            // =========================================
            test('TC_NO_0738: Verify toggling automation on/off with Save persists across reload, restoring the original setting after', async ({ page }) => {
                const wasEnabled = await blog.isAutomationEnabled();

                await test.step('Toggle and Save', async () => {
                    await blog.toggleAutomation();
                    await blog.saveAutomationSettings();
                    await page.waitForTimeout(1000);
                });
                await test.step('Verify the new state persists after reload', async () => {
                    await page.reload();
                    await blog.waitForLoaded();
                    await blog.openAutomationTab();
                    expect(await blog.isAutomationEnabled()).toBe(!wasEnabled);
                });
                await test.step('Restore: toggle back to the original state and Save', async () => {
                    await blog.toggleAutomation();
                    await blog.saveAutomationSettings();
                    await page.waitForTimeout(1000);
                    await page.reload();
                    await blog.waitForLoaded();
                    await blog.openAutomationTab();
                    expect(await blog.isAutomationEnabled()).toBe(wasEnabled);
                });
            });

            // ========== TC_NO_0739 =====================
            // TC_NO_0739 = Verify Reset discards unsaved changes to the automation toggle without
            // persisting them
            // Priority   = Medium
            // Never clicks Save, so the real setting is never actually mutated - Reset undoing the
            // in-memory change is itself the assertion.
            // =========================================
            test('TC_NO_0739: Verify Reset discards an unsaved automation toggle change', async ({ page }) => {
                const wasEnabled = await blog.isAutomationEnabled();

                await blog.toggleAutomation();
                expect(await blog.isAutomationEnabled()).toBe(!wasEnabled);

                await blog.resetAutomationSettings();
                await page.waitForTimeout(500);
                expect(await blog.isAutomationEnabled()).toBe(wasEnabled);
            });
        });
    });

});
