import { test } from '@playwright/test';

/**
 * Drop-in replacement for Playwright's test.step() that adds a plain console.log line
 * alongside the normal step reporting.
 *
 * Why this exists: test.step() alone only shows up in the HTML report / trace viewer —
 * nothing prints to the terminal while a test is running, which makes it hard to tell what
 * a test is doing during a live/CI run without opening the report afterward. Wrapping
 * test.step() here means every step's title is written ONCE and shows up in both places,
 * instead of duplicating the title in a separate console.log call next to every test.step()
 * (which drifts out of sync the moment one copy gets edited and the other doesn't).
 *
 * Usage: same shape as test.step() — replace `await test.step('...', async () => {...})`
 * with `await step('...', async () => {...})`. Works with any suite's extended `test` object
 * (Back Office or Hotel fixtures) since test.step()'s behavior doesn't depend on which
 * fixtures are attached, only on running inside an active test.
 */
export async function step<T>(title: string, action: () => Promise<T>): Promise<T> {
    console.log(`[STEP] ${title}`);
    return test.step(title, action);
}
