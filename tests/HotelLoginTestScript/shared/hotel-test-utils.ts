import { Page } from '@playwright/test';

/** Polls for a toast/alert message matching the pattern to appear on the page. */
export async function waitForToastMessage(page: Page, pattern: RegExp, timeoutMs = 10000): Promise<boolean> {
    const started = Date.now();
    const toast = page.locator('[data-sonner-toast], [role="alert"], [aria-live="polite"], [aria-live="assertive"]').first();

    while (Date.now() - started < timeoutMs) {
        const visible = await toast.isVisible().catch(() => false);
        if (visible) {
            const text = await toast.textContent().catch(() => '');
            if (pattern.test(text ?? '')) {
                return true;
            }
        }

        const bodyText = await page.locator('body').innerText().catch(() => '');
        if (pattern.test(bodyText)) {
            return true;
        }

        await page.waitForTimeout(250);
    }

    return false;
}
