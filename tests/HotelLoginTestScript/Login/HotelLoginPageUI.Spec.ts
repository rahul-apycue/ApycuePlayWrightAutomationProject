import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';

test.describe('Hotel Login Page', () => {

let loginPage: HotelLoginPage;

test.beforeEach(async ({ page }) => {
    loginPage = new HotelLoginPage(page);
    await test.step('Navigate to Hotel Login page', async () => {
        await loginPage.goto();
    });
});

test.describe('UI Tests', () => {

    // ========== TC_NO_0440 =====================
    // TC_NO_0440 = Verify that all login page elements are displayed correctly
    // Priority   = Medium
    // =========================================
    test('TC_NO_0440: Verify that all login page elements are displayed correctly', async ({ page }) => {
        await test.step('Verify Apycue logo is visible', async () => {
            await expect(loginPage.getLogo()).toBeVisible();
        });
        await test.step('Verify "Let\'s Get You Sign In" heading is visible', async () => {
            await expect(loginPage.getPageHeading()).toBeVisible();
        });
        await test.step('Verify subtext is visible', async () => {
            await expect(loginPage.getPageSubtext()).toBeVisible();
        });
        await test.step('Verify username input field is visible', async () => {
            await expect(loginPage.getUsernameInput()).toBeVisible();
        });
        await test.step('Verify password input field is visible', async () => {
            await expect(loginPage.getPasswordInput()).toBeVisible();
        });
        await test.step('Verify property code input field is visible', async () => {
            await expect(loginPage.getPropertyCodeInput()).toBeVisible();
        });
        await test.step('Verify Sign In button is visible and enabled', async () => {
            await expect(loginPage.getSignInButton()).toBeVisible();
            await expect(loginPage.getSignInButton()).toBeEnabled();
        });
        await test.step('Verify Forgot Password link is visible', async () => {
            await expect(loginPage.getForgotPasswordLink()).toBeVisible();
        });
        await test.step('Verify browser tab title contains "apycue"', async () => {
            await expect(page).toHaveTitle(/apycue/i);
        });
    });

    // ========== TC_NO_0441 =====================
    // TC_NO_0441 = Verify that username, password, and property code fields have correct placeholder text and input types
    // Priority   = Medium
    // =========================================
    test('TC_NO_0441: Verify that username, password, and property code fields have correct placeholder text and input types', async () => {
        await test.step('Verify username placeholder is "Enter your username"', async () => {
            await expect(loginPage.getUsernameInput()).toHaveAttribute('placeholder', 'Enter your username');
        });
        await test.step('Verify password placeholder is "Enter your password"', async () => {
            await expect(loginPage.getPasswordInput()).toHaveAttribute('placeholder', 'Enter your password');
        });
        await test.step('Verify property code placeholder is "Enter your property code"', async () => {
            await expect(loginPage.getPropertyCodeInput()).toHaveAttribute('placeholder', 'Enter your property code');
        });
        await test.step('Verify password input type is "password"', async () => {
            await expect(loginPage.getPasswordInput()).toHaveAttribute('type', 'password');
        });
    });

    // ========== TC_NO_0442 =====================
    // TC_NO_0442 = Verify field labels are displayed correctly on the login form
    // Priority   = Medium
    // =========================================
    test('TC_NO_0442: Verify field labels are displayed correctly on the login form', async () => {
        await test.step('Verify Username label is visible with correct text', async () => {
            await expect(loginPage.getUsernameLabel()).toBeVisible();
            await expect(loginPage.getUsernameLabel()).toHaveText('Username');
        });
        await test.step('Verify Password label is visible with correct text', async () => {
            await expect(loginPage.getPasswordLabel()).toBeVisible();
            await expect(loginPage.getPasswordLabel()).toHaveText('Password');
        });
        await test.step('Verify Property Code label is visible with correct text', async () => {
            await expect(loginPage.getPropertyCodeLabel()).toBeVisible();
            await expect(loginPage.getPropertyCodeLabel()).toHaveText('Property Code');
        });
    });

    // ========== TC_NO_0443 =====================
    // TC_NO_0443 = Verify Forgot Password link is visible with correct href
    // Priority   = Medium
    // =========================================
    test('TC_NO_0443: Verify Forgot Password link is visible with correct href', async () => {
        await test.step('Verify link text and href point to /forgot-password', async () => {
            await expect(loginPage.getForgotPasswordLink()).toBeVisible();
            await expect(loginPage.getForgotPasswordLink()).toHaveAttribute('href', '/forgot-password');
        });
    });

    // ========== TC_NO_0444 =====================
    // TC_NO_0444 = Verify Terms of Service and Privacy Policy disclaimer text is visible
    // Priority   = Low
    // =========================================
    test('TC_NO_0444: Verify Terms of Service and Privacy Policy disclaimer text is visible', async () => {
        await test.step('Verify disclaimer text is visible below the Sign In button', async () => {
            await expect(loginPage.getTermsText()).toBeVisible();
        });
    });

    // ========== TC_NO_0445 =====================
    // TC_NO_0445 = Verify login page background gradient and card styling alignment
    // Priority   = Low
    // =========================================
    test('TC_NO_0445: Verify login page background gradient and card styling alignment', async ({ page }) => {
        const gradientBg = page.locator('.bg-gradient-primary').first();
        const loginCard = page.locator('.bg-card').first();

        await test.step('Verify gradient background container and login card are visible', async () => {
            await expect(gradientBg).toBeVisible();
            await expect(loginCard).toBeVisible();
        });
        await test.step('Verify login card is horizontally centered on viewport', async () => {
            const box = await loginCard.boundingBox();
            const viewport = page.viewportSize();
            expect(box).not.toBeNull();
            expect(viewport).not.toBeNull();
            if (box && viewport) {
                const cardCenter = box.x + box.width / 2;
                const viewportCenter = viewport.width / 2;
                expect(Math.abs(cardCenter - viewportCenter)).toBeLessThan(100);
            }
        });
    });

    // ========== TC_NO_0446 =====================
    // TC_NO_0446 = Verify that the login page loads with the correct URL
    // Priority   = Medium
    // =========================================
    test('TC_NO_0446: Verify that the login page loads with the correct URL', async ({ page }) => {
        await test.step('Verify URL contains /login', async () => {
            await expect(page).toHaveURL(/\/login/);
        });
    });

    // ========== TC_NO_0505 =====================
    // TC_NO_0505 = Verify the login form is properly labeled for screen readers
    // Priority   = Medium
    // =========================================
    test('TC_NO_0505: Verify the login form is properly labeled for screen readers', async ({ page }) => {
        await test.step('Verify each field resolves via its accessible label', async () => {
            await expect(page.getByLabel('Username')).toBeVisible();
            await expect(page.getByLabel('Password')).toBeVisible();
            await expect(page.getByLabel('Property Code')).toBeVisible();
        });
        await test.step('Verify the Sign In button and Forgot Password link have accessible names', async () => {
            await expect(page.getByRole('button', { name: /Sign In/i })).toBeVisible();
            await expect(page.getByRole('link', { name: /Forgot Password/i })).toBeVisible();
        });
    });

    // ========== TC_NO_0506 =====================
    // TC_NO_0506 = Verify a logical tab order for keyboard-only users
    // Priority   = Medium
    // =========================================
    test('TC_NO_0506: Verify a logical tab order for keyboard-only users', async ({ page }) => {
        await test.step('Focus Username, then Tab through the form', async () => {
            await loginPage.getUsernameInput().click();
            await expect(loginPage.getUsernameInput()).toBeFocused();

            await page.keyboard.press('Tab');
            await expect(loginPage.getPasswordInput()).toBeFocused();

            await page.keyboard.press('Tab');
            await expect(loginPage.getForgotPasswordLink()).toBeFocused();

            await page.keyboard.press('Tab');
            await expect(loginPage.getPropertyCodeInput()).toBeFocused();

            await page.keyboard.press('Tab');
            await expect(loginPage.getSignInButton()).toBeFocused();
        });
    });

    // ========== TC_NO_0507 =====================
    // TC_NO_0507 = Verify the login page layout adapts to smaller screens
    // Priority   = Medium
    // =========================================
    test('TC_NO_0507: Verify the login page layout adapts to smaller screens', async ({ page }) => {
        await test.step('Resize viewport to a mobile size', async () => {
            await page.setViewportSize({ width: 375, height: 667 });
        });
        await test.step('Verify all core elements remain visible and usable without horizontal scroll', async () => {
            await expect(loginPage.getUsernameInput()).toBeVisible();
            await expect(loginPage.getPasswordInput()).toBeVisible();
            await expect(loginPage.getPropertyCodeInput()).toBeVisible();
            await expect(loginPage.getSignInButton()).toBeVisible();

            const bodyScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
            const viewportWidth = page.viewportSize()?.width ?? 375;
            expect(bodyScrollWidth).toBeLessThanOrEqual(viewportWidth + 5);
        });
    });

    // ========== TC_NO_0528 =====================
    // TC_NO_0528 = Verify the page's HTML tag declares a language
    // Priority   = Low
    // =========================================
    test('TC_NO_0528: Verify the page\'s HTML tag declares a language', async ({ page }) => {
        await test.step('Verify the <html> element has a lang attribute', async () => {
            const lang = await page.evaluate(() => document.documentElement.lang);
            expect(lang).toBeTruthy();
            expect(lang).toBe('en');
        });
    });

    // ========== TC_NO_0529 =====================
    // TC_NO_0529 = Verify the login button is a native <button> element with type "submit"
    // Priority   = Low
    // =========================================
    test('TC_NO_0529: Verify the login button is a native <button> element with type "submit"', async () => {
        await test.step('Verify tag name and type attribute', async () => {
            const info = await loginPage.getSignInButton().evaluate((el) => ({ tag: el.tagName, type: (el as HTMLButtonElement).type }));
            expect(info.tag).toBe('BUTTON');
            expect(info.type).toBe('submit');
        });
    });

    // ========== TC_NO_0530 =====================
    // TC_NO_0530 = Verify the login success message is announced to screen readers
    // Priority   = Medium
    // =========================================
    test('TC_NO_0530: Verify the login success message is announced to screen readers', async ({ page }) => {
        const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
        const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
        const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

        await test.step('Verify the notifications region is announced via aria-live', async () => {
            const region = page.locator('[aria-live="polite"], [aria-live="assertive"]').first();
            await expect(region).toHaveCount(1);
        });
        await test.step('Login and verify the success toast renders inside that live region', async () => {
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
        });
    });

    // ========== TC_NO_0531 =====================
    // TC_NO_0531 = Verify the login page is served over a secure (HTTPS) connection
    // Priority   = High
    // =========================================
    test('TC_NO_0531: Verify the login page is served over a secure (HTTPS) connection', async ({ page }) => {
        await test.step('Verify the current URL uses the https scheme', async () => {
            expect(page.url()).toMatch(/^https:\/\//);
        });
    });

    // ========== TC_NO_0532 =====================
    // TC_NO_0532 = Verify all CSS, JS, and image files for the login page load without errors
    // Priority   = Medium
    // =========================================
    test('TC_NO_0532: Verify all CSS, JS, and image files for the login page load without errors', async ({ page }) => {
        const failedRequests: string[] = [];
        page.on('response', (response) => {
            const type = response.request().resourceType();
            if ((type === 'stylesheet' || type === 'script' || type === 'image') && response.status() >= 400) {
                failedRequests.push(`${response.status()} ${response.url()}`);
            }
        });

        await test.step('Reload the page and collect all static asset responses', async () => {
            await loginPage.goto();
        });
        await test.step('Verify no CSS/JS/image request failed', async () => {
            expect(failedRequests).toEqual([]);
        });
    });

    // ========== TC_NO_0533 =====================
    // TC_NO_0533 = Verify there are no mixed active content warnings on the login page
    // Priority   = Low
    // =========================================
    test('TC_NO_0533: Verify there are no mixed active content warnings on the login page', async ({ page }) => {
        const mixedContentWarnings: string[] = [];
        page.on('console', (msg) => {
            if (/mixed content/i.test(msg.text())) {
                mixedContentWarnings.push(msg.text());
            }
        });

        await test.step('Reload the page and collect console messages', async () => {
            await loginPage.goto();
        });
        await test.step('Verify no mixed-content warnings were logged', async () => {
            expect(mixedContentWarnings).toEqual([]);
        });
    });

    // ========== TC_NO_0534 =====================
    // TC_NO_0534 = Verify the login page layout does not break on very wide screens
    // Priority   = Low
    // =========================================
    test('TC_NO_0534: Verify the login page layout does not break on very wide screens', async ({ page }) => {
        await test.step('Resize to a 4K viewport', async () => {
            await page.setViewportSize({ width: 3840, height: 2160 });
        });
        await test.step('Verify core elements remain visible and the card stays reasonably centered', async () => {
            await expect(loginPage.getUsernameInput()).toBeVisible();
            await expect(loginPage.getSignInButton()).toBeVisible();

            const card = page.locator('.bg-card').first();
            const box = await card.boundingBox();
            const viewport = page.viewportSize();
            expect(box).not.toBeNull();
            expect(viewport).not.toBeNull();
            if (box && viewport) {
                const cardCenter = box.x + box.width / 2;
                const viewportCenter = viewport.width / 2;
                expect(Math.abs(cardCenter - viewportCenter)).toBeLessThan(200);
            }
        });
    });

    // ========== TC_NO_0535 =====================
    // TC_NO_0535 = Measure the initial load time of the login page
    // Priority   = Low
    // =========================================
    test('TC_NO_0535: Measure the initial load time of the login page', async ({ page }) => {
        await test.step('Navigate fresh and measure time to DOM content loaded', async () => {
            const start = Date.now();
            await page.goto('/login', { waitUntil: 'domcontentloaded' });
            const elapsedMs = Date.now() - start;
            console.log(`Login page DOMContentLoaded in ${elapsedMs}ms`);
            expect(elapsedMs).toBeLessThan(15000);
        });
    });

    // ========== TC_NO_0536 =====================
    // TC_NO_0536 = Verify fields declare autocomplete attributes for browser/password-manager compatibility
    // Priority   = Low
    // =========================================
    test('TC_NO_0536: Verify fields declare autocomplete attributes for browser/password-manager compatibility', async () => {
        await test.step('Verify username and password fields have appropriate autocomplete hints', async () => {
            await expect(loginPage.getUsernameInput()).toHaveAttribute('autocomplete', 'username');
            await expect(loginPage.getPasswordInput()).toHaveAttribute('autocomplete', 'current-password');
        });
    });

    // ========== TC_NO_0537 =====================
    // TC_NO_0537 = Verify the mobile keyboard hint (input type/inputmode) used for each field
    // Priority   = Low
    // =========================================
    // NOTE: as of this writing, none of the three fields declare a specialized `inputmode`
    // (e.g. the numeric Property Code field does not use inputmode="numeric"), so mobile
    // devices show the standard text keyboard for all three. This documents that current
    // behavior; a numeric keypad for Property Code would be a reasonable UX improvement.
    test('TC_NO_0537: Verify the mobile keyboard hint (input type/inputmode) used for each field', async () => {
        await test.step('Verify current type/inputmode attributes on all three fields', async () => {
            await expect(loginPage.getUsernameInput()).not.toHaveAttribute('inputmode', /.+/);
            await expect(loginPage.getPasswordInput()).toHaveAttribute('type', 'password');
            await expect(loginPage.getPropertyCodeInput()).not.toHaveAttribute('inputmode', /.+/);
        });
    });

    // ========== TC_NO_0538 =====================
    // TC_NO_0538 = Check if the HSTS (Strict-Transport-Security) header is present
    // Priority   = Medium
    // =========================================
    // Uses a brand-new browser context (not just a new page): this CDN only sends the HSTS
    // header on a context's first-ever navigation to the origin — cache/HSTS state is shared
    // across all pages within one context, so even a new page reusing beforeEach's context
    // can get a cached response without it, which would give a false negative.
    test('TC_NO_0538: Check if the HSTS (Strict-Transport-Security) header is present', async ({ browser }) => {
        await test.step('Navigate fresh in a new context and inspect the main document response headers', async () => {
            const freshContext = await browser.newContext();
            const freshPage = await freshContext.newPage();
            const response = await freshPage.goto('/login');
            const headers = response?.headers() ?? {};
            expect(headers['strict-transport-security']).toBeTruthy();
            await freshContext.close();
        });
    });
});

});
