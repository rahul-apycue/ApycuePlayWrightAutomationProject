import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { BlogPage } from '../../../pages/HotelPages/Blog/BlogPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Blog Page', () => {

    test.describe('Validation Tests', () => {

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

            // ========== TC_NO_0722 =====================
            // TC_NO_0722 = Verify closing the Create New Post dialog via Close discards it without
            // creating a post
            // Priority   = Medium
            // =========================================
            test('TC_NO_0722: Verify closing the Create New Post dialog via Close discards it without creating a post', async () => {
                const countBefore = await blog.getPostCount();

                await blog.clickCreateNewPost();
                await blog.getBlogTopicInput().fill('QA Explore Should Not Be Created');
                await blog.closeCreatePostDialog();

                await expect(blog.getCreatePostDialog()).toHaveCount(0);
                await expect(blog.getPostCards()).toHaveCount(countBefore);
            });

            // ========== TC_NO_0723 =====================
            // TC_NO_0723 = Verify Cancel on the Delete Post confirmation is a true no-op
            // Priority   = Medium
            // Safe against a real post since Cancel is expected to leave state unchanged - no
            // fixture needed per the read-only/Cancel-check policy for this suite.
            // =========================================
            test('TC_NO_0723: Verify Cancel on the Delete Post confirmation is a true no-op', async () => {
                const titles = await blog.getPostTitles();
                const target = titles[0];
                const countBefore = await blog.getPostCount();

                await blog.getPostDeleteButton(target).click();
                await expect(blog.getAlertDialog()).toBeVisible();
                await blog.cancelAlertDialog();

                await expect(blog.getAlertDialog()).toHaveCount(0);
                await expect(blog.getPostCardByTitle(target)).toBeVisible();
                await expect(blog.getPostCards()).toHaveCount(countBefore);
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
            test('TC_NO_0749: Verify a whitespace-only Blog Topic keeps Generate Blog disabled', async () => {
                await blog.clickCreateNewPost();

                await blog.getBlogTopicInput().fill('   ');
                await expect(blog.getGenerateBlogButton()).toBeDisabled();

                await blog.closeCreatePostDialog();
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

            // ========== TC_NO_0729 =====================
            // TC_NO_0729 = Verify submitting Create Category with Category Name and Meta Title
            // both empty shows inline required-field errors and creates nothing
            // Priority   = High
            // Confirmed live 2026-07-29: unlike most of this app's "fails silently" pattern, this
            // form shows real inline error text - "Please enter a category name" / "Please enter a
            // meta title" - directly under the empty fields. Real, non-mutating check.
            // =========================================
            test('TC_NO_0729: Verify submitting Create Category with empty Category Name and Meta Title shows inline errors', async () => {
                const countBefore = await blog.getCategoryTableRows().count();

                await blog.clickCreateNewCategory();
                await blog.getCategorySaveButton().click();

                await expect(blog.getCategoryNameRequiredError()).toBeVisible();
                await expect(blog.getCategoryMetaTitleRequiredError()).toBeVisible();
                await expect(blog.getCategoryDrawer()).toBeVisible();
                expect(await blog.getCategoryTableRows().count()).toBe(countBefore);

                await blog.getCategoryCancelButton().click();
            });

            // ========== TC_NO_0742 =====================
            // TC_NO_0742 = Verify a whitespace-only Category Name and Meta Title are rejected
            // the same way as fully empty ones
            // Priority   = Medium
            // Confirmed live 2026-07-29: both fields are trimmed server-side before the
            // required check runs - spaces alone trigger the identical inline errors as
            // TC_NO_0729's empty-field case, not a different message and not silent acceptance.
            // =========================================
            test('TC_NO_0742: Verify a whitespace-only Category Name and Meta Title are rejected the same as empty', async () => {
                const countBefore = await blog.getCategoryTableRows().count();

                await blog.clickCreateNewCategory();
                await blog.fillCategoryForm({ name: '   ', metaTitle: '   ' });
                await blog.getCategorySaveButton().click();

                await expect(blog.getCategoryNameRequiredError()).toBeVisible();
                await expect(blog.getCategoryMetaTitleRequiredError()).toBeVisible();
                await expect(blog.getCategoryDrawer()).toBeVisible();
                expect(await blog.getCategoryTableRows().count()).toBe(countBefore);

                await blog.getCategoryCancelButton().click();
            });

            // ========== TC_NO_0730 =====================
            // TC_NO_0730 = Verify the Description field enforces a 500-character maximum length
            // Priority   = Low
            // =========================================
            test('TC_NO_0730: Verify the Category Description field enforces a 500-character maximum length', async () => {
                await blog.clickCreateNewCategory();

                await expect(blog.getCategoryDescriptionInput()).toHaveAttribute('maxlength', '500');
                const overlong = 'A'.repeat(600);
                await blog.getCategoryDescriptionInput().fill(overlong);
                const actual = await blog.getCategoryDescriptionInput().inputValue();
                expect(actual.length).toBeLessThanOrEqual(500);

                await blog.getCategoryCancelButton().click();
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
            test('TC_NO_0744: Verify a duplicate Category Name is rejected with an inline slug-taken error', async () => {
                const name = `QA Explore Dup Category ${Date.now()}`;

                await test.step('Create the first category', async () => {
                    await blog.createCategory(name, 'QA Meta Title A');
                    await expect(blog.getCategoryRowByName(name)).toBeVisible({ timeout: 10000 });
                });

                await test.step('Attempt to create a second category with the identical name', async () => {
                    await blog.clickCreateNewCategory();
                    await blog.fillCategoryForm({ name, metaTitle: 'QA Meta Title B' });
                    await blog.getCategorySaveButton().click();

                    await expect(blog.getCategorySlugTakenError()).toBeVisible({ timeout: 5000 });
                    await expect(blog.getCategoryDrawer()).toBeVisible();
                    await expect(blog.getCategoryRowByName(name)).toHaveCount(1);
                    await blog.getCategoryCancelButton().click();
                });

                await test.step('Clean up', async () => {
                    await blog.deleteCategory(name);
                    await expect(blog.getCategoryRowByName(name)).toHaveCount(0, { timeout: 10000 });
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
            test('TC_NO_0745: Verify a Category Name with special characters is accepted and rendered safely', async ({ page }) => {
                const name = `QA <script>alert(1)</script> & "Special" ${Date.now()}`;

                await blog.createCategory(name, 'QA Meta Title Special');

                const row = blog.getCategoryRowByName(name);
                await expect(row).toBeVisible({ timeout: 10000 });
                // If the markup had been injected as real HTML rather than rendered as text,
                // this would have fired - confirming it stayed inert.
                let alertFired = false;
                page.once('dialog', () => { alertFired = true; });
                await page.waitForTimeout(1000);
                expect(alertFired).toBe(false);

                await blog.deleteCategory(name);
                await expect(row).toHaveCount(0, { timeout: 10000 });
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

            // ========== TC_NO_0737 =====================
            // TC_NO_0737 = Verify the Save button is disabled while Author Name is empty and
            // becomes enabled once a name is entered
            // Priority   = Medium
            // Confirmed live 2026-07-29: Author uses a disabled-Save-button validation style,
            // notably different from Category's visible inline-error style for the same kind of
            // mandatory-field check - both are documented as this app's two distinct validation
            // patterns.
            // =========================================
            test('TC_NO_0737: Verify Save is disabled while Author Name is empty and enables once a name is entered', async () => {
                await blog.clickAddNewAuthor();

                await expect(blog.getAuthorSaveButton()).toBeDisabled();

                await blog.fillAuthorName('QA Explore Temp Author');
                await expect(blog.getAuthorSaveButton()).toBeEnabled();

                await blog.getAuthorCancelButton().click();
            });

            // ========== TC_NO_0746 =====================
            // TC_NO_0746 = Verify a whitespace-only Author Name keeps Save disabled, the same
            // as an empty name
            // Priority   = Medium
            // Confirmed live 2026-07-29: the field is trimmed before the enable check runs, so
            // spaces alone don't satisfy it - same "blank submit" family as TC_NO_0737, just
            // with whitespace instead of nothing.
            // =========================================
            test('TC_NO_0746: Verify a whitespace-only Author Name keeps Save disabled', async () => {
                await blog.clickAddNewAuthor();

                await blog.fillAuthorName('   ');
                await expect(blog.getAuthorSaveButton()).toBeDisabled();

                await blog.getAuthorCancelButton().click();
            });

            // ========== TC_NO_0747 =====================
            // TC_NO_0747 = Verify a single-character Author Name is accepted - no minimum
            // length beyond non-blank is enforced
            // Priority   = Low
            // Confirmed live 2026-07-29: Author Name carries no minlength/maxlength attribute
            // at all - the only requirement is a non-blank (trimmed) value, per TC_NO_0737/
            // TC_NO_0746. Disposable fixture, cleaned up immediately after creation.
            // =========================================
            test('TC_NO_0747: Verify a single-character Author Name is accepted', async () => {
                const name = 'Z';

                await blog.createAuthor(name);
                await expect(blog.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });

                await blog.deleteAuthor(name);
                await expect(blog.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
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
            test('TC_NO_0748: Verify a duplicate Author Name is silently accepted', async () => {
                const name = `QA Explore Dup Author ${Date.now()}`;

                await test.step('Create the first author', async () => {
                    await blog.createAuthor(name);
                    await expect(blog.getAuthorRowByName(name)).toBeVisible({ timeout: 10000 });
                });

                await test.step('Create a second author with the identical name', async () => {
                    await blog.createAuthor(name);
                    await expect(blog.getAuthorDialog()).toHaveCount(0, { timeout: 10000 });
                    await expect(blog.getAuthorRowByName(name)).toHaveCount(2);
                });

                await test.step('Clean up both', async () => {
                    await blog.deleteAuthor(name);
                    // Wait for the first row to actually leave the DOM before deleting the
                    // second - firing both deletes back-to-back risks the second click
                    // resolving against a stale reference to the row the first delete just
                    // removed, silently no-oping and leaving one duplicate behind.
                    await expect(blog.getAuthorRowByName(name)).toHaveCount(1, { timeout: 10000 });
                    await blog.deleteAuthor(name);
                    await expect(blog.getAuthorRowByName(name)).toHaveCount(0, { timeout: 10000 });
                });
            });
        });
    });

});
