import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Login Choice Page', () => {

test.describe('Login Choice - UI Tests', () => {

    // ========== TC_NO_0017 =====================
    // TC_NO_0017 = Verify that the
    // Priority   = Medium
    // =========================================
    test('TC_NO_0017: Verify that the "Select Login Type" heading is displayed on the page', async ({ adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Verify heading is visible', async () => {
            await expect(loginChoicePage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0018 =====================
    // TC_NO_0018 = Verify that the
    // Priority   = Medium
    // =========================================
    test('TC_NO_0018: Verify that the "Choose where you want to login" subtext is displayed', async ({ adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Verify subtext is visible', async () => {
            await expect(loginChoicePage.getPageSubtext()).toBeVisible();
        });
    });

    // ========== TC_NO_0019 =====================
    // TC_NO_0019 = Verify that the
    // Priority   = Medium
    // =========================================
    test('TC_NO_0019: Verify that the "Hotel Login" button is displayed on the page', async ({ adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Verify Hotel Login button is visible', async () => {
            await expect(loginChoicePage.getHotelLoginButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0020 =====================
    // TC_NO_0020 = Verify that the
    // Priority   = Medium
    // =========================================
    test('TC_NO_0020: Verify that the "Back Office Login" button is displayed on the page', async ({ adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Verify Back Office Login button is visible', async () => {
            await expect(loginChoicePage.getBackOfficeButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0021 =====================
    // TC_NO_0021 = Verify that the
    // Priority   = Medium
    // =========================================
    test('TC_NO_0021: Verify that the "Logout" button is displayed on the page', async ({ adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Verify Logout button is visible', async () => {
            await expect(loginChoicePage.getLogoutButton()).toBeVisible();
        });
    });

    // ========== TC_NO_0022 =====================
    // TC_NO_0022 = Verify that the page URL is /backoffice/login-choice
    // Priority   = Medium
    // =========================================
    test('TC_NO_0022: Verify that the page URL is /backoffice/login-choice', async ({ page, adminAtLoginChoicePage }) => {
        await step('Verify URL is correct', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0023 =====================
    // TC_NO_0023 = Verify that the browser tab title contains
    // Priority   = Medium
    // =========================================
    test('TC_NO_0023: Verify that the browser tab title contains "apycue"', async ({ page, adminAtLoginChoicePage }) => {
        await step('Verify page title', async () => {
            await expect(page).toHaveTitle(/apycue/i);
        });
    });

    // ========== TC_NO_0024 =====================
    // TC_NO_0024 = Verify that all three buttons are enabled and clickable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0024: Verify that all three buttons are enabled and clickable', async ({ adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Verify Hotel Login button is enabled', async () => {
            await expect(loginChoicePage.getHotelLoginButton()).toBeEnabled();
        });
        await step('Verify Back Office Login button is enabled', async () => {
            await expect(loginChoicePage.getBackOfficeButton()).toBeEnabled();
        });
        await step('Verify Logout button is enabled', async () => {
            await expect(loginChoicePage.getLogoutButton()).toBeEnabled();
        });
    });
});

});
