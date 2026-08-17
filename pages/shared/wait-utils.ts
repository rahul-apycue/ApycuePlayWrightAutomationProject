import { Locator, Page, expect } from '@playwright/test';

/**
 * Shared waiting primitives for the page objects.
 *
 * The rule these encode: a wait either succeeds or THROWS. It never returns normally on timeout.
 *
 * This replaces the previous poll-loop style, which looked like it was waiting but silently gave
 * up after its deadline and returned as if it had succeeded — so a page that never loaded flowed
 * straight into the test's assertions and failed 25s later against some unrelated locator, hiding
 * the real cause. See the "Tier 1" notes in CLAUDE.md.
 *
 * Model for this style: pages/HotelPages/WebsiteBuilder/WebsiteBuilderPage.ts, which already used
 * waitFor({ state: 'visible' }) (throws) rather than a swallowed poll.
 */

/**
 * Waits until at least one of the supplied locators is visible, and throws with all of their
 * selectors named if none appears in time.
 *
 * Use this for a page area with several legitimate end states that aren't known ahead of time —
 * e.g. a list that may render rows, an empty table shell, or a "no results" message depending on
 * data. Asserting the union is honest; branching on which one appeared and returning early is not.
 *
 * `.first()` matters: `a.or(b)` resolves to BOTH elements when both happen to be present, which
 * would trip Playwright's strict-mode check on toBeVisible().
 */
export async function expectAnyVisible(
    locators: Locator[],
    timeout = 20000,
): Promise<void> {
    if (locators.length === 0) {
        throw new Error('expectAnyVisible() called with no locators.');
    }
    const union = locators.reduce((acc, next) => acc.or(next));
    await expect(union.first()).toBeVisible({ timeout });
}

/**
 * Asserts that something is STILL visible after a settle period — i.e. that an action was
 * rejected and did not take effect.
 *
 * This is the one place a fixed wait is genuinely the right tool: proving a negative ("the dialog
 * did not close") requires giving the app time to act before checking. A plain toBeVisible()
 * resolves immediately and would pass even if the dialog closed a millisecond later.
 *
 * Used for this app's documented silent-rejection behaviour — confirming a deactivation with no
 * reason selected leaves the dialog open with no error message at all (see CLAUDE.md).
 */
export async function expectStillVisibleAfterSettle(
    locator: Locator,
    settleMs = 1500,
): Promise<void> {
    // eslint-disable-next-line playwright/no-wait-for-timeout -- deliberate: see the note above.
    await locator.page().waitForTimeout(settleMs);
    await expect(locator).toBeVisible();
}

/**
 * Gives a fire-and-forget mutation (a Save/Toggle click with no visible completion signal —
 * no toast, no button state change) time to actually land server-side before the caller reloads
 * or navigates away to verify it persisted.
 *
 * This is a real, load-bearing wait, not a hedge: reloading immediately after such a click risks
 * a genuine race against the save request. It is centralized here, instead of scattered as
 * inline magic-number sleeps at each call site, so the timing assumption is documented once.
 * TODO(verify-live): check whether these actions actually emit a toast/response Blog's page
 * object could wait on instead (`page.waitForResponse` or a toast locator) — if so, replace
 * this with a real signal and delete the sleep entirely.
 */
export async function waitForMutationToSettle(page: Page, settleMs = 1000): Promise<void> {
    // eslint-disable-next-line playwright/no-wait-for-timeout -- deliberate: no completion signal exists yet, see TODO above
    await page.waitForTimeout(settleMs);
}

/**
 * Waits for a search/filter result set to stop changing.
 *
 * Why this is polling rather than a proper wait: the Back Office list pages expose NO loading
 * indicator of any kind (confirmed 2026-08-13 — only the Hotel-side pages have "Loading..."
 * placeholders), so there is no element whose appearance/disappearance marks "the search has
 * finished". The previous code handled that with a fixed `waitForTimeout(2000)` repeated at 16
 * call sites; this consolidates that single timing assumption into one place that at least
 * *verifies* the result set settled, and throws when it never does.
 *
 * TODO(verify-live): once a session is available, check whether these pages render a skeleton or
 * fire an identifiable GraphQL request on search. Either would let this become a real wait
 * (waitForResponse / skeleton hidden) instead of a stability poll.
 */
export async function settleAfterSearch(
    page: Page,
    rows: Locator,
    timeout = 15000,
): Promise<void> {
    const deadline = Date.now() + timeout;
    const stableForMs = 600;
    const pollMs = 200;

    let lastCount = -1;
    let stableSince = 0;

    while (Date.now() < deadline) {
        const count = await rows.count();
        if (count === lastCount) {
            if (stableSince === 0) {
                stableSince = Date.now();
            } else if (Date.now() - stableSince >= stableForMs) {
                return;
            }
        } else {
            lastCount = count;
            stableSince = 0;
        }
        // No settle signal exists on these pages (see the note above), so a bounded stability
        // poll is the honest option.
        // eslint-disable-next-line playwright/no-wait-for-timeout -- see comment above
        await page.waitForTimeout(pollMs);
    }

    throw new Error(
        `Search results never settled within ${timeout}ms (last observed row count: ${lastCount}). ` +
        'The list is still changing, or the page never finished loading.',
    );
}
