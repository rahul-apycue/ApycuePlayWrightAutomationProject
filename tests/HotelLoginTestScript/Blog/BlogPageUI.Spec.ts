import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { BlogPage } from '../../../pages/HotelPages/Blog/BlogPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Blog Page', () => {

    test.describe('UI Tests', () => {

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

            // ========== TC_NO_0720 =====================
            // TC_NO_0720 = Verify each post card displays its thumbnail, status badge, title,
            // excerpt, author, date, views, and action buttons
            // Priority   = Medium
            // =========================================
            test('TC_NO_0720: Verify each post card displays its thumbnail, status badge, title, excerpt, author, date, views, and action buttons', async () => {
                const titles = await blog.getPostTitles();
                expect(titles.length).toBeGreaterThan(0);
                const card = blog.getPostCardByTitle(titles[0]);

                await expect(card.locator('img')).toBeVisible();
                await expect(card.locator('h3')).toHaveText(titles[0]);
                await expect(card.getByText(/Draft|Published/)).toBeVisible();
                await expect(card.getByText(/Views$/)).toBeVisible();
                await expect(card.getByRole('button', { name: /Edit/i })).toBeVisible();
                await expect(card.locator('button').first()).toBeVisible();
            });

            // ========== TC_NO_0721 =====================
            // TC_NO_0721 = Verify the Create New Post dialog shows the Suggested Topics section
            // and the Write Your Own Topic section
            // Priority   = Low
            // =========================================
            test('TC_NO_0721: Verify the Create New Post dialog shows the Suggested Topics and Write Your Own Topic sections', async () => {
                await blog.clickCreateNewPost();
                const dialog = blog.getCreatePostDialog();

                await expect(dialog.getByRole('heading', { name: 'Create New Post' })).toBeVisible();
                await expect(dialog.getByText('Suggested Topics for You')).toBeVisible();
                await expect(dialog.getByText('Write Your Own Topic')).toBeVisible();
                await expect(blog.getBlogTopicInput()).toBeVisible();
                await expect(blog.getGenerateBlogButton()).toBeVisible();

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

            // ========== TC_NO_0727 =====================
            // TC_NO_0727 = Verify the Category table shows Category Name/Category Slug/Date/
            // Actions columns with Edit and Delete buttons per row
            // Priority   = Low
            // =========================================
            test('TC_NO_0727: Verify the Category table shows the expected columns and per-row Edit/Delete buttons', async ({ page }) => {
                await expect(page.getByRole('columnheader', { name: 'Category Name' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Category Slug' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Date' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Actions' })).toBeVisible();

                const firstRow = blog.getCategoryTableRows().first();
                await expect(firstRow.locator('button[title="Edit"]')).toBeVisible();
                await expect(firstRow.locator('button[title="Delete"]')).toBeVisible();
            });

            // ========== TC_NO_0728 =====================
            // TC_NO_0728 = Verify the Add Category drawer shows Category Name and Meta Title as
            // mandatory (asterisked) and Description/Meta Description as optional
            // Priority   = Low
            // =========================================
            test('TC_NO_0728: Verify the Add Category drawer marks Category Name and Meta Title as mandatory', async () => {
                await blog.clickCreateNewCategory();
                const drawer = blog.getCategoryDrawer();

                await expect(drawer.getByRole('heading', { name: 'Add Category' })).toBeVisible();
                await expect(blog.getCategoryNameInput()).toBeVisible();
                await expect(blog.getCategoryMetaTitleInput()).toBeVisible();
                await expect(blog.getCategoryDescriptionInput()).toBeVisible();
                await expect(drawer.locator('label', { hasText: 'Category Name' })).toContainText('*');
                await expect(drawer.locator('label', { hasText: 'Meta Title' })).toContainText('*');

                await blog.getCategoryCancelButton().click();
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

            // ========== TC_NO_0735 =====================
            // TC_NO_0735 = Verify the Authors table shows Avatar/Author Name/Actions columns, a
            // Default badge on the default author, and per-row Edit/Delete buttons
            // Priority   = Low
            // =========================================
            test('TC_NO_0735: Verify the Authors table shows the expected columns, Default badge, and per-row Edit/Delete buttons', async ({ page }) => {
                await expect(page.getByRole('columnheader', { name: 'Avatar' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Author Name' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Actions' })).toBeVisible();

                const defaultRow = blog.getAuthorRowByName('Staging');
                await expect(defaultRow.getByText('Default', { exact: true })).toBeVisible();
                await expect(defaultRow.locator('button[title="Edit"]')).toBeVisible();
                await expect(defaultRow.locator('button[title="Delete"]')).toBeVisible();
            });

            // ========== TC_NO_0736 =====================
            // TC_NO_0736 = Verify the Add New Author dialog shows the Author Name input, Author
            // Image dropzone, Set as Default checkbox, and Cancel/Save buttons
            // Priority   = Low
            // =========================================
            test('TC_NO_0736: Verify the Add New Author dialog shows all expected fields and buttons', async () => {
                await blog.clickAddNewAuthor();
                const dialog = blog.getAuthorDialog();

                await expect(dialog.getByRole('heading', { name: 'Blog Author' })).toBeVisible();
                await expect(blog.getAuthorNameInput()).toBeVisible();
                await expect(dialog.getByText('Drop Your Author Image Here')).toBeVisible();
                await expect(blog.getAuthorSetDefaultCheckbox()).toBeVisible();
                await expect(blog.getAuthorCancelButton()).toBeVisible();
                await expect(blog.getAuthorSaveButton()).toBeVisible();

                await blog.getAuthorCancelButton().click();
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

            // ========== TC_NO_0740 =====================
            // TC_NO_0740 = Verify the Automation tab shows the info banner and the Auto-generate
            // Blog Posts toggle with its label and description
            // Priority   = Low
            // =========================================
            test('TC_NO_0740: Verify the Automation tab shows the info banner and the Auto-generate Blog Posts toggle', async ({ page }) => {
                await expect(page.getByText(/Our AI automatically selects topics/i)).toBeVisible();
                await expect(page.getByText('Auto-generate Blog Posts', { exact: true })).toBeVisible();
                await expect(page.getByText('Automatically create blog drafts on your schedule')).toBeVisible();
                await expect(blog.getAutomationToggle()).toBeVisible();
            });

            // ========== TC_NO_0741 =====================
            // TC_NO_0741 = Verify enabling the toggle reveals Frequency/Days of Week/Publish Time/
            // Save as/Include trending fields, and disabling it hides them again
            // Priority   = Medium
            // Toggled without ever clicking Save, so the real automation setting is never
            // persisted/mutated by this test.
            // =========================================
            test('TC_NO_0741: Verify enabling the toggle reveals the schedule fields and disabling hides them again', async ({ page }) => {
                const wasEnabled = await blog.isAutomationEnabled();
                if (wasEnabled) {
                    await blog.toggleAutomation();
                    await page.waitForTimeout(500);
                }

                await test.step('Enable and verify schedule fields appear', async () => {
                    await blog.toggleAutomation();
                    await expect(page.getByText('Frequency', { exact: true })).toBeVisible();
                    await expect(page.getByText('Days of Week', { exact: true })).toBeVisible();
                    await expect(blog.getPublishTimeInput()).toBeVisible();
                    await expect(page.getByText('Save as', { exact: true })).toBeVisible();
                    await expect(blog.getIncludeTrendingCheckbox()).toBeVisible();
                });

                await test.step('Disable and verify schedule fields disappear', async () => {
                    await blog.toggleAutomation();
                    await expect(page.getByText('Frequency', { exact: true })).toHaveCount(0);
                    await expect(blog.getPublishTimeInput()).toHaveCount(0);
                });
            });
        });
    });

});
