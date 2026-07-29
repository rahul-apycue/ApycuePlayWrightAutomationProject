import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the Hotel-side Blog module (/website/blog) — one page with four
 * pill-tab sub-views (Posts, Category, Authors, Automation) that are plain buttons, not
 * role="tab"/role="tablist" (confirmed live 2026-07-29). All four tabs share the same
 * "Blogs" h1 and the same tab-switcher row, so a single page-object class covers all of
 * them, matching this codebase's "one class per page, not per tab" convention.
 *
 * ARIA role distinction confirmed live: Create/Add forms (Create New Post, Add Category,
 * Add/Edit Author) render with role="dialog"; every delete confirmation (Post/Category/
 * Author) renders with the DIFFERENT role="alertdialog" — querying the wrong role returns
 * zero matches and looks like a silent failure.
 */
export class BlogPage {
    private page: Page;

    private pageHeading: Locator;
    private postsTabButton: Locator;
    private categoryTabButton: Locator;
    private authorsTabButton: Locator;
    private automationTabButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: /^Blogs$/i });
        this.postsTabButton = page.getByRole('button', { name: 'Posts', exact: true });
        this.categoryTabButton = page.getByRole('button', { name: 'Category', exact: true });
        this.authorsTabButton = page.getByRole('button', { name: 'Authors', exact: true });
        this.automationTabButton = page.getByRole('button', { name: 'Automation', exact: true });
    }

    async goto() {
        await this.page.goto('/website/blog');
        await this.waitForLoaded();
    }

    // A generic "Loading dashboard..." splash briefly covers the page after any authenticated
    // navigation - same app-shell behavior documented on Website Studio/Builder.
    async waitForLoaded() {
        await this.pageHeading.waitFor({ state: 'visible', timeout: 20000 });
    }

    getPageHeading() { return this.pageHeading; }
    getPostsTabButton() { return this.postsTabButton; }
    getCategoryTabButton() { return this.categoryTabButton; }
    getAuthorsTabButton() { return this.authorsTabButton; }
    getAutomationTabButton() { return this.automationTabButton; }

    async openPostsTab() {
        await this.postsTabButton.click();
        await this.waitForPostsLoaded();
    }

    // Post cards render asynchronously after the tab/heading itself is already visible - a
    // brief settle wait avoids reading an empty grid mid-render, mirroring Website Builder's
    // separate "Loading websites..." second loading state (no such placeholder text is shown
    // here, so this waits on the cards themselves instead).
    async waitForPostsLoaded() {
        await this.getPostCards().first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => { });
    }
    async openCategoryTab() { await this.categoryTabButton.click(); }
    async openAuthorsTab() { await this.authorsTabButton.click(); }
    async openAutomationTab() { await this.automationTabButton.click(); }

    getDialog(): Locator {
        return this.page.getByRole('dialog');
    }

    getAlertDialog(): Locator {
        return this.page.getByRole('alertdialog');
    }

    async cancelAlertDialog() {
        await this.getAlertDialog().getByRole('button', { name: /^Cancel$/i }).click();
    }

    // ============================= Posts tab =============================

    private postSearchInput(): Locator {
        return this.page.getByPlaceholder('Search Post');
    }

    private createNewPostButton(): Locator {
        return this.page.getByRole('button', { name: 'Create New Post' });
    }

    // "All (N)" / "Published (N)" / "Draft (N)" pill filters, sibling to the tab switcher.
    getPostFilterButton(label: 'All' | 'Published' | 'Draft'): Locator {
        return this.page.getByRole('button', { name: new RegExp(`^${label} \\(\\d+\\)$`) });
    }

    async getPostFilterCounts(): Promise<string[]> {
        return this.page.locator('div.inline-flex.h-10.w-fit button').allTextContents();
    }

    async clickPostFilter(label: 'All' | 'Published' | 'Draft') {
        await this.getPostFilterButton(label).click();
        await this.waitForPostsLoaded();
    }

    async searchPosts(query: string) {
        await this.postSearchInput().fill(query);
    }

    async clearPostSearch() {
        await this.postSearchInput().fill('');
    }

    getPostSearchInput() { return this.postSearchInput(); }

    async clickCreateNewPost() {
        await this.createNewPostButton().click();
    }

    getCreatePostDialog(): Locator {
        return this.getDialog();
    }

    getBlogTopicInput(): Locator {
        return this.getCreatePostDialog().getByPlaceholder(/Enter your blog topic/i);
    }

    getGenerateBlogButton(): Locator {
        return this.getCreatePostDialog().getByRole('button', { name: /^Generate Blog$/i });
    }

    async closeCreatePostDialog() {
        await this.getCreatePostDialog().getByRole('button', { name: /^Close$/i }).click();
    }

    // Kicks off a real AI generation (~40s-9min, no hard cap unlike Website Studio) and waits
    // for the editor to land on the generated post's real UUID route.
    async createPostWithTopic(topic: string) {
        await this.clickCreateNewPost();
        await this.getBlogTopicInput().fill(topic);
        await this.getGenerateBlogButton().click();
        await this.page.waitForURL(/\/website\/blog\/edit\/(?!new)[a-f0-9-]+/i, { timeout: 600000 });
    }

    // Post cards share the same class-name pattern discovered on Website Builder's cards -
    // a relative flex-col card with a rounded-[20px] radius - filtered here to the ones that
    // actually carry a post title heading, distinguishing them from any other page furniture
    // that happens to share the base classes.
    getPostCards(): Locator {
        return this.page.locator('div.relative.flex.flex-col.justify-between.gap-4.rounded-\\[20px\\]').filter({ has: this.page.locator('h3') });
    }

    async getPostCount(): Promise<number> {
        return this.getPostCards().count();
    }

    async getPostTitles(): Promise<string[]> {
        return this.getPostCards().locator('h3').allTextContents();
    }

    getPostCardByTitle(title: string): Locator {
        const heading = this.page.locator('h3').filter({ hasText: new RegExp(`^${escapeRegExp(title)}$`) });
        return this.getPostCards().filter({ has: heading }).first();
    }

    getPostStarButton(title: string): Locator {
        return this.getPostCardByTitle(title).getByRole('button').first();
    }

    // The star button's own class never changes on toggle - the actual featured/not-featured
    // state lives in its inner material-symbols span's "FILL" font-variation-setting (1 =
    // filled/featured, 0 = outline/not featured), confirmed live 2026-07-29.
    async isPostFeatured(title: string): Promise<boolean> {
        const style = await this.getPostStarButton(title).locator('span').getAttribute('style');
        return !!style?.includes('"FILL" 1');
    }

    getPostEditButton(title: string): Locator {
        return this.getPostCardByTitle(title).getByRole('button', { name: /Edit/i });
    }

    // Immediate, unconfirmed action - no dialog appears (confirmed live 2026-07-28), unlike
    // Website Builder's Publish which does show a confirmation dialog.
    getPostPublishButton(title: string): Locator {
        return this.getPostCardByTitle(title).getByRole('button', { name: /Publish/i });
    }

    getPostUnpublishButton(title: string): Locator {
        return this.getPostCardByTitle(title).getByRole('button', { name: /Unpublish/i });
    }

    getPostDeleteButton(title: string): Locator {
        return this.getPostCardByTitle(title).locator('button:has(span:text("delete"))');
    }

    async clickPostEdit(title: string) {
        await this.getPostEditButton(title).click();
    }

    async clickPostPublish(title: string) {
        await this.getPostPublishButton(title).click();
    }

    async clickPostUnpublish(title: string) {
        await this.getPostUnpublishButton(title).click();
    }

    async deletePost(title: string) {
        await this.getPostDeleteButton(title).click();
        await this.getAlertDialog().getByRole('button', { name: /^Delete$/i }).click();
    }

    async togglePostFeature(title: string) {
        await this.getPostStarButton(title).click();
    }

    // ============================= Category tab =============================

    private createNewCategoryButton(): Locator {
        return this.page.getByRole('button', { name: 'Create New Category' });
    }

    getCategoryTableRows(): Locator {
        return this.page.locator('table tbody tr');
    }

    async getCategoryNames(): Promise<string[]> {
        return this.getCategoryTableRows().locator('td').first().allTextContents();
    }

    getCategoryRowByName(name: string): Locator {
        return this.getCategoryTableRows().filter({ hasText: name });
    }

    async clickCreateNewCategory() {
        await this.createNewCategoryButton().click();
    }

    // Slide-in drawer from the right, role="dialog" (same as the modal Create Post dialog -
    // Radix uses role="dialog" for both dialogs and Sheet/drawer variants).
    getCategoryDrawer(): Locator {
        return this.getDialog();
    }

    getCategoryNameInput(): Locator {
        return this.getCategoryDrawer().locator('input[name="name"]');
    }

    getCategoryDescriptionInput(): Locator {
        return this.getCategoryDrawer().locator('textarea[name="description"]');
    }

    getCategoryMetaTitleInput(): Locator {
        return this.getCategoryDrawer().locator('input[name="metaTitle"]');
    }

    getCategoryMetaDescriptionInput(): Locator {
        return this.getCategoryDrawer().locator('textarea[name="metaDescription"]');
    }

    getCategorySaveButton(): Locator {
        return this.getCategoryDrawer().getByRole('button', { name: /^Save$/i });
    }

    getCategoryCancelButton(): Locator {
        return this.getCategoryDrawer().getByRole('button', { name: /^Cancel$/i });
    }

    // Inline, visible error text - confirmed live this differs from the app's general
    // "fails silently, no error banner" pattern documented elsewhere for this suite.
    getCategoryNameRequiredError(): Locator {
        return this.getCategoryDrawer().getByText(/Please enter a category name/i);
    }

    getCategoryMetaTitleRequiredError(): Locator {
        return this.getCategoryDrawer().getByText(/Please enter a meta title/i);
    }

    // Shown inline near the Category URL field when the auto-generated slug collides with an
    // existing category's slug - confirmed live 2026-07-29: duplicate Category Name is
    // rejected, unlike Authors (see below) which silently accepts a duplicate name.
    getCategorySlugTakenError(): Locator {
        return this.getCategoryDrawer().getByText(/already taken/i);
    }

    async fillCategoryForm(fields: { name?: string; description?: string; metaTitle?: string; metaDescription?: string }) {
        if (fields.name !== undefined) await this.getCategoryNameInput().fill(fields.name);
        if (fields.description !== undefined) await this.getCategoryDescriptionInput().fill(fields.description);
        if (fields.metaTitle !== undefined) await this.getCategoryMetaTitleInput().fill(fields.metaTitle);
        if (fields.metaDescription !== undefined) await this.getCategoryMetaDescriptionInput().fill(fields.metaDescription);
    }

    async createCategory(name: string, metaTitle: string) {
        await this.clickCreateNewCategory();
        await this.fillCategoryForm({ name, metaTitle });
        await this.getCategorySaveButton().click();
    }

    getCategoryEditButton(name: string): Locator {
        return this.getCategoryRowByName(name).locator('button[title="Edit"]');
    }

    getCategoryDeleteButton(name: string): Locator {
        return this.getCategoryRowByName(name).locator('button[title="Delete"]');
    }

    async deleteCategory(name: string) {
        await this.getCategoryDeleteButton(name).click();
        await this.getAlertDialog().getByRole('button', { name: /^Delete$/i }).click();
    }

    // ============================= Authors tab =============================

    private addNewAuthorButton(): Locator {
        return this.page.getByRole('button', { name: 'Add New Author' });
    }

    getAuthorTableRows(): Locator {
        return this.page.locator('table tbody tr');
    }

    getAuthorRowByName(name: string): Locator {
        return this.getAuthorTableRows().filter({ hasText: name });
    }

    async getAuthorRowTexts(): Promise<string[]> {
        return this.getAuthorTableRows().allTextContents();
    }

    async isAuthorDefault(name: string): Promise<boolean> {
        const text = await this.getAuthorRowByName(name).innerText();
        return text.includes('Default');
    }

    async clickAddNewAuthor() {
        await this.addNewAuthorButton().click();
    }

    // Shared "Blog Author" dialog for both Add and Edit.
    getAuthorDialog(): Locator {
        return this.getDialog();
    }

    getAuthorNameInput(): Locator {
        return this.getAuthorDialog().getByPlaceholder('Author Name');
    }

    // Confirmed live 2026-07-29: this checkbox always renders checked AND disabled in both the
    // Add and Edit dialogs, regardless of how many authors already exist. It is inert - saving
    // never actually marks the author as default despite the checked visual state. There is no
    // reachable UI control that changes which author is the default; Default status can only
    // ever be observed, never set, through this dialog.
    getAuthorSetDefaultCheckbox(): Locator {
        return this.getAuthorDialog().locator('#is-default');
    }

    getAuthorSaveButton(): Locator {
        return this.getAuthorDialog().getByRole('button', { name: /^Save$/i });
    }

    getAuthorCancelButton(): Locator {
        return this.getAuthorDialog().getByRole('button', { name: /^Cancel$/i });
    }

    async fillAuthorName(name: string) {
        await this.getAuthorNameInput().fill(name);
    }

    async createAuthor(name: string) {
        await this.clickAddNewAuthor();
        await this.fillAuthorName(name);
        await this.getAuthorSaveButton().click();
    }

    // .first() defensively - Author Name is not required to be unique (confirmed live,
    // TC_NO_0748), so a duplicate-named row must not turn a row lookup into a strict-mode
    // violation the way Category names never can (Category duplicates are rejected outright).
    getAuthorEditButton(name: string): Locator {
        return this.getAuthorRowByName(name).first().locator('button[title="Edit"]');
    }

    async clickAuthorEdit(name: string) {
        await this.getAuthorEditButton(name).click();
    }

    getAuthorDeleteButton(name: string): Locator {
        return this.getAuthorRowByName(name).first().locator('button[title="Delete"]');
    }

    async deleteAuthor(name: string) {
        await this.getAuthorDeleteButton(name).click();
        await this.getAlertDialog().getByRole('button', { name: /^Delete$/i }).click();
    }

    // ============================= Automation tab =============================

    getAutomationToggle(): Locator {
        return this.page.locator('#automation-toggle');
    }

    async isAutomationEnabled(): Promise<boolean> {
        return (await this.getAutomationToggle().getAttribute('aria-checked')) === 'true';
    }

    async toggleAutomation() {
        await this.getAutomationToggle().click();
    }

    // Only rendered once the toggle is ON.
    getFrequencyCombobox(): Locator {
        return this.page.getByRole('combobox').first();
    }

    getDaysOfWeekCombobox(): Locator {
        return this.page.getByRole('combobox').filter({ hasText: /Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/i });
    }

    getDayOption(day: string): Locator {
        return this.page.getByRole('option', { name: day, exact: true });
    }

    getPublishTimeInput(): Locator {
        return this.page.locator('input[type="time"]');
    }

    getSaveAsDraftRadio(): Locator {
        return this.page.locator('#post-as-draft');
    }

    getSaveAsPublishedRadio(): Locator {
        return this.page.locator('#post-as-published');
    }

    getIncludeTrendingCheckbox(): Locator {
        return this.page.locator('#automation-include-trending');
    }

    getAutomationResetButton(): Locator {
        return this.page.getByRole('button', { name: /^Reset$/i });
    }

    getAutomationSaveButton(): Locator {
        return this.page.getByRole('button', { name: /^Save$/i });
    }

    async selectFrequency(label: string) {
        await this.getFrequencyCombobox().click();
        await this.page.getByRole('option', { name: label, exact: true }).click();
    }

    async selectDayOfWeek(day: string) {
        await this.getDaysOfWeekCombobox().click();
        await this.getDayOption(day).click();
        await this.page.keyboard.press('Escape');
    }

    async saveAutomationSettings() {
        await this.getAutomationSaveButton().click();
    }

    async resetAutomationSettings() {
        await this.getAutomationResetButton().click();
    }
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
