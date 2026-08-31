import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { CREDENTIALS, PATTERNS } from '../shared/test-data';

test('inspect what storage the app actually uses for auth', async ({ page, context }) => {
    const loginPage = new LoginPage(page);
    const loginChoicePage = new LoginChoicePage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.goto();
    await loginPage.login(CREDENTIALS.admin.email, CREDENTIALS.admin.password);
    await expect(page).toHaveURL(PATTERNS.loginChoice);
    await loginChoicePage.clickBackOfficeLogin();
    await expect(dashboardPage.getWelcomeHeading()).toBeVisible();

    const cookies = await context.cookies();
    console.log('COOKIE COUNT:', cookies.length);
    console.log('COOKIE NAMES:', cookies.map(c => c.name));

    const localStorageEntries = await page.evaluate(() => {
        const out: Record<string, string> = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)!;
            out[key] = localStorage.getItem(key)!.slice(0, 100);
        }
        return out;
    });
    console.log('LOCALSTORAGE KEYS:', Object.keys(localStorageEntries));
    console.log('LOCALSTORAGE SAMPLE:', JSON.stringify(localStorageEntries, null, 2).slice(0, 2000));

    const dbNames = await page.evaluate(async () => {
        const dbs = await indexedDB.databases();
        return dbs.map(d => d.name ?? '');
    });
    console.log('INDEXEDDB DATABASES:', dbNames);

    // Now save storageState and inspect its actual shape
    const state = await context.storageState();
    console.log('STORAGE STATE ORIGINS:', state.origins.map(o => ({ origin: o.origin, keys: o.localStorage.map(l => l.name) })));

    expect(true).toBe(true);
});
