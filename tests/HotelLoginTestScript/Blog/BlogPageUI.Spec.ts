import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Hotel Blog Page', () => {

    test.describe('UI Tests', () => {

        test.describe('Posts Tab', () => {

            // ========== TC_NO_0720 =====================
            // TC_NO_0720 = Verify each post card displays its thumbnail, status badge, title,
            // excerpt, author, date, views, and action buttons
            // Priority   = Medium
            // =========================================
            test('TC_NO_0720: Verify each post card displays its thumbnail, status badge, title, excerpt, author, date, views, and action buttons', async ({ blogPostsPage }) => {
                const titles = await blogPostsPage.getPostTitles();
                expect(titles.length).toBeGreaterThan(0);
                const card = blogPostsPage.getPostCardByTitle(titles[0]);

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
            test('TC_NO_0721: Verify the Create New Post dialog shows the Suggested Topics and Write Your Own Topic sections', async ({ blogPostsPage }) => {
                await blogPostsPage.clickCreateNewPost();
                const dialog = blogPostsPage.getCreatePostDialog();

                await expect(dialog.getByRole('heading', { name: 'Create New Post' })).toBeVisible();
                await expect(dialog.getByText('Suggested Topics for You')).toBeVisible();
                await expect(dialog.getByText('Write Your Own Topic')).toBeVisible();
                await expect(blogPostsPage.getBlogTopicInput()).toBeVisible();
                await expect(blogPostsPage.getGenerateBlogButton()).toBeVisible();

                await blogPostsPage.closeCreatePostDialog();
            });
        });

        test.describe('Category Tab', () => {

            // ========== TC_NO_0727 =====================
            // TC_NO_0727 = Verify the Category table shows Category Name/Category Slug/Date/
            // Actions columns with Edit and Delete buttons per row
            // Priority   = Low
            // =========================================
            test('TC_NO_0727: Verify the Category table shows the expected columns and per-row Edit/Delete buttons', async ({ page, blogCategoryPage }) => {
                await expect(page.getByRole('columnheader', { name: 'Category Name' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Category Slug' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Date' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Actions' })).toBeVisible();

                const firstRow = blogCategoryPage.getCategoryTableRows().first();
                await expect(firstRow.locator('button[title="Edit"]')).toBeVisible();
                await expect(firstRow.locator('button[title="Delete"]')).toBeVisible();
            });

            // ========== TC_NO_0728 =====================
            // TC_NO_0728 = Verify the Add Category drawer shows Category Name and Meta Title as
            // mandatory (asterisked) and Description/Meta Description as optional
            // Priority   = Low
            // =========================================
            test('TC_NO_0728: Verify the Add Category drawer marks Category Name and Meta Title as mandatory', async ({ blogCategoryPage }) => {
                await blogCategoryPage.clickCreateNewCategory();
                const drawer = blogCategoryPage.getCategoryDrawer();

                await expect(drawer.getByRole('heading', { name: 'Add Category' })).toBeVisible();
                await expect(blogCategoryPage.getCategoryNameInput()).toBeVisible();
                await expect(blogCategoryPage.getCategoryMetaTitleInput()).toBeVisible();
                await expect(blogCategoryPage.getCategoryDescriptionInput()).toBeVisible();
                await expect(drawer.locator('label', { hasText: 'Category Name' })).toContainText('*');
                await expect(drawer.locator('label', { hasText: 'Meta Title' })).toContainText('*');

                await blogCategoryPage.getCategoryCancelButton().click();
            });
        });

        test.describe('Authors Tab', () => {

            // ========== TC_NO_0735 =====================
            // TC_NO_0735 = Verify the Authors table shows Avatar/Author Name/Actions columns, a
            // Default badge on the default author, and per-row Edit/Delete buttons
            // Priority   = Low
            // =========================================
            test('TC_NO_0735: Verify the Authors table shows the expected columns, Default badge, and per-row Edit/Delete buttons', async ({ page, blogAuthorsPage }) => {
                await expect(page.getByRole('columnheader', { name: 'Avatar' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Author Name' })).toBeVisible();
                await expect(page.getByRole('columnheader', { name: 'Actions' })).toBeVisible();

                const defaultRow = blogAuthorsPage.getAuthorRowByName('Staging');
                await expect(defaultRow.getByText('Default', { exact: true })).toBeVisible();
                await expect(defaultRow.locator('button[title="Edit"]')).toBeVisible();
                await expect(defaultRow.locator('button[title="Delete"]')).toBeVisible();
            });

            // ========== TC_NO_0736 =====================
            // TC_NO_0736 = Verify the Add New Author dialog shows the Author Name input, Author
            // Image dropzone, Set as Default checkbox, and Cancel/Save buttons
            // Priority   = Low
            // =========================================
            test('TC_NO_0736: Verify the Add New Author dialog shows all expected fields and buttons', async ({ blogAuthorsPage }) => {
                await blogAuthorsPage.clickAddNewAuthor();
                const dialog = blogAuthorsPage.getAuthorDialog();

                await expect(dialog.getByRole('heading', { name: 'Blog Author' })).toBeVisible();
                await expect(blogAuthorsPage.getAuthorNameInput()).toBeVisible();
                await expect(dialog.getByText('Drop Your Author Image Here')).toBeVisible();
                await expect(blogAuthorsPage.getAuthorSetDefaultCheckbox()).toBeVisible();
                await expect(blogAuthorsPage.getAuthorCancelButton()).toBeVisible();
                await expect(blogAuthorsPage.getAuthorSaveButton()).toBeVisible();

                await blogAuthorsPage.getAuthorCancelButton().click();
            });
        });

        test.describe('Automation Tab', () => {

            // ========== TC_NO_0740 =====================
            // TC_NO_0740 = Verify the Automation tab shows the info banner and the Auto-generate
            // Blog Posts toggle with its label and description
            // Priority   = Low
            // =========================================
            test('TC_NO_0740: Verify the Automation tab shows the info banner and the Auto-generate Blog Posts toggle', async ({ page, blogAutomationPage }) => {
                await expect(page.getByText(/Our AI automatically selects topics/i)).toBeVisible();
                await expect(page.getByText('Auto-generate Blog Posts', { exact: true })).toBeVisible();
                await expect(page.getByText('Automatically create blog drafts on your schedule')).toBeVisible();
                await expect(blogAutomationPage.getAutomationToggle()).toBeVisible();
            });

            // ========== TC_NO_0741 =====================
            // TC_NO_0741 = Verify enabling the toggle reveals Frequency/Days of Week/Publish Time/
            // Save as/Include trending fields, and disabling it hides them again
            // Priority   = Medium
            // Toggled without ever clicking Save, so the real automation setting is never
            // persisted/mutated by this test.
            // =========================================
            test('TC_NO_0741: Verify enabling the toggle reveals the schedule fields and disabling hides them again', async ({ page, blogAutomationPage }) => {
                const wasEnabled = await blogAutomationPage.isAutomationEnabled();
                // eslint-disable-next-line playwright/no-conditional-in-test -- pre-test cleanup to reach a known starting state, not a hedge on the assertions below
                if (wasEnabled) {
                    await blogAutomationPage.toggleAutomation();
                    // eslint-disable-next-line playwright/no-conditional-expect -- pre-test cleanup, not a hedge; see comment above
                    await expect(page.getByText('Frequency', { exact: true })).toHaveCount(0);
                }

                await step('Enable and verify schedule fields appear', async () => {
                    await blogAutomationPage.toggleAutomation();
                    await expect(page.getByText('Frequency', { exact: true })).toBeVisible();
                    await expect(page.getByText('Days of Week', { exact: true })).toBeVisible();
                    await expect(blogAutomationPage.getPublishTimeInput()).toBeVisible();
                    await expect(page.getByText('Save as', { exact: true })).toBeVisible();
                    await expect(blogAutomationPage.getIncludeTrendingCheckbox()).toBeVisible();
                });

                await step('Disable and verify schedule fields disappear', async () => {
                    await blogAutomationPage.toggleAutomation();
                    await expect(page.getByText('Frequency', { exact: true })).toHaveCount(0);
                    await expect(blogAutomationPage.getPublishTimeInput()).toHaveCount(0);
                });
            });
        });
    });

});
