import { expect, Page, Locator } from '@playwright/test';

/**
 * Shared assertion bodies for the "menu navigates here / browser back-forward keeps route
 * stable / refresh keeps user here" trio that Manage Hotels, Manage Reseller, View Hotel, and
 * White Label Partner's Navigation specs all implement identically (confirmed by diffing all
 * four files: the same three tests, differing only in TC_NO id/description, URL pattern, and
 * which fixture supplies the page object).
 *
 * Deliberately NOT used by ManageMedia's or UserManagement's Navigation specs — each has a real,
 * documented difference (ManageMedia's refresh test waits on waitForPageContent() first;
 * UserManagement has an extra browser-forward test, a more lenient back-navigation assertion,
 * and an extra direct-URL-access test) that would be lost or awkwardly special-cased by forcing
 * them through this shape. TC_NO is a stable label, not a requirement that every page's tests be
 * structurally identical — see CLAUDE.md.
 *
 * Playwright resolves fixtures by statically parsing each test callback's destructured
 * parameter names, so the `{ page, xPage }` destructuring itself can't be extracted into a
 * helper — only the assertion bodies below are shared; each spec file still names its own
 * fixture in its own test signature.
 */
export function standardNavigationAssertions(urlPattern: RegExp) {
    return {
        async assertNavigated(page: Page, pageObject: { pageHeading: Locator }): Promise<void> {
            await expect(page).toHaveURL(urlPattern);
            await expect(pageObject.pageHeading).toBeVisible();
        },

        async assertBackForwardStable(page: Page): Promise<void> {
            await page.goBack();
            await expect(page).toHaveURL(/\/backoffice\//);
            await page.goForward();
            await expect(page).toHaveURL(urlPattern);
        },

        async assertRefreshStable(page: Page, pageObject: { pageHeading: Locator }): Promise<void> {
            await page.reload();
            await expect(page).toHaveURL(urlPattern);
            await expect(pageObject.pageHeading).toBeVisible();
        },
    };
}
