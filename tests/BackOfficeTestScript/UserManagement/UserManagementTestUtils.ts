/**
 * Generates disposable-but-realistic user identities for Create User tests, sourced live from
 * fakenamegenerator.com (+ its paired fakemailgenerator.com inbox) rather than hardcoded values —
 * needed because the app's own duplicate-email rejection means a fixed test email couldn't be
 * reused across runs. Falls back to a synthetic identity if the external site is unreachable
 * or its markup has changed, so a third-party outage doesn't take down these tests entirely.
 */
import { BrowserContext, Page } from '@playwright/test';

export type CreateUserTestData = {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
};

/** Strips a string down to lowercase alphanumerics — used to build safe username fragments from arbitrary names. */
function sanitizeToken(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Synthetic identity used when the live fakenamegenerator.com flow fails for any reason. */
function buildFallbackUserData(): CreateUserTestData {
    const stamp = Date.now().toString().slice(-6);
    const firstName = 'Rahul';
    const lastName = `Auto${stamp}`;
    const email = `rahul.auto.${stamp}@examplemail.test`;
    const username = `${sanitizeToken(firstName)}.${sanitizeToken(lastName)}`;
    console.warn('[UserManagementTestUtils] Using fallback fake user data.');
    return { firstName, lastName, email, username };
}

/** Pulls first/last name out of the generator page's <h3> identity heading. */
function extractNameFromFakeNameHtml(html: string): { firstName: string; lastName: string } | null {
    const headingMatch = html.match(/<h3>\s*([A-Za-z][A-Za-z'\-.\s]+)\s*<\/h3>/i);
    if (!headingMatch?.[1]) {
        return null;
    }

    const rawName = headingMatch[1].trim().replace(/\s+/g, ' ');
    const parts = rawName.split(' ').filter(Boolean);
    if (parts.length < 2) {
        return null;
    }

    const firstName = parts[0];
    const lastName = parts[parts.length - 1];
    return { firstName, lastName };
}

/** After following the generated identity's "activate" link, reads the resulting disposable inbox address off fakemailgenerator.com. */
async function readActivatedEmailFromFakeMailPage(activationPage: Page): Promise<string | null> {
    try {
        // Sequence requested: click COPY after activation.
        await activationPage.getByRole('button', { name: /copy/i }).first().click({ timeout: 10000 });

        const userPart = (await activationPage.locator('input[type="text"]').first().inputValue().catch(() => '')).trim();
        const domainPart = (await activationPage.locator('input[type="text"], [role="combobox"], button')
            .filter({ hasText: /@/ })
            .first()
            .textContent()
            .catch(() => ''))?.trim() ?? '';

        if (userPart && domainPart.includes('@')) {
            const normalizedDomain = domainPart.replace(/\s+/g, '');
            return `${userPart}${normalizedDomain}`;
        }

        const headingText = (await activationPage.getByText(/@/, { exact: false }).first().textContent().catch(() => '')) ?? '';
        const emailMatch = headingText.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
        return emailMatch?.[0] ?? null;
    } catch {
        return null;
    }
}

/**
 * Pulls identity from FakeNameGenerator using UI flow:
 * 1) Read username/email
 * 2) Click "Click here to activate it!"
 * 3) Click COPY on FakeMailGenerator
 * 4) Return email for Create User
 */
export async function getCreateUserDataFromFakeNameGenerator(context: BrowserContext): Promise<CreateUserTestData> {
    const fakePage = await context.newPage();
    try {
        await fakePage.goto('https://www.fakenamegenerator.com/gen-random-en-uk.php', { waitUntil: 'domcontentloaded', timeout: 30000 });

        const identityHeading = await fakePage.locator('h3').first().textContent().catch(() => '');
        const parsedName = identityHeading ? extractNameFromFakeNameHtml(`<h3>${identityHeading}</h3>`) : null;
        if (!parsedName) {
            await fakePage.close();
            return buildFallbackUserData();
        }

        const rawEmail = (await fakePage.locator('dt:has-text("Email Address") + dd').first().textContent().catch(() => ''))?.trim() ?? '';
        const rawUsername = (await fakePage.locator('dt:has-text("Username") + dd').first().textContent().catch(() => ''))?.trim() ?? '';

        const activateLink = fakePage.getByRole('link', { name: /click here to activate it!/i }).first();
        const activateHref = await activateLink.getAttribute('href').catch(() => null);

        let activatedEmail: string | null = null;
        if (activateHref) {
            await fakePage.goto(activateHref, { waitUntil: 'domcontentloaded', timeout: 30000 });
            activatedEmail = await readActivatedEmailFromFakeMailPage(fakePage);
        } else {
            // Fall back to direct click in case href is dynamic.
            await activateLink.click({ timeout: 10000 }).catch(() => {});
            activatedEmail = await readActivatedEmailFromFakeMailPage(fakePage);
        }

        const stamp = Date.now().toString().slice(-6);
        const firstName = parsedName.firstName;
        const lastName = `${parsedName.lastName}${stamp}`;

        const safeEmailFromSite = activatedEmail || rawEmail;
        const email = safeEmailFromSite && safeEmailFromSite.includes('@')
            ? safeEmailFromSite.toLowerCase().replace(/\s+/g, '')
            : `${sanitizeToken(firstName)}.${sanitizeToken(lastName)}@examplemail.test`;

        const username = rawUsername
            ? sanitizeToken(rawUsername)
            : `${sanitizeToken(firstName)}.${sanitizeToken(parsedName.lastName)}${stamp}`;

        await fakePage.close();
        console.log(`[UserManagementTestUtils] Fake identity resolved: username=${username}, email=${email}`);
        return { firstName, lastName, email, username };
    } catch {
        await fakePage.close().catch(() => {});
        return buildFallbackUserData();
    }
}
