import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { WebsiteBuilderPage } from '../../../pages/HotelPages/WebsiteBuilder/WebsiteBuilderPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Website Builder Page', () => {

    let loginPage: HotelLoginPage;
    let dashboardPage: HotelDashboardPage;
    let builder: WebsiteBuilderPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new HotelLoginPage(page);
        dashboardPage = new HotelDashboardPage(page);
        builder = new WebsiteBuilderPage(page);
        await test.step('Login with valid active admin credentials and open Website Builder', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
            await builder.goto();
            await expect(builder.getPageHeading()).toBeVisible();
        });
    });

    test.describe('Validation Tests', () => {

        // ========== TC_NO_0702 =====================
        // TC_NO_0702 = Verify the rename field enforces a 30-character maximum length
        // Priority   = Low
        // Confirmed live 2026-07-27: the inline rename <input> that replaces the name heading
        // carries maxlength="30". Uses a disposable copy so the rename never touches a real
        // template.
        // =========================================
        test('TC_NO_0702: Verify the rename field enforces a 30-character maximum length', async ({ page }) => {
            const originalName = await builder.getFirstOriginalCardName();
            const copyName = `Copy of ${originalName}`;

            await test.step('Create a disposable copy and open its rename field', async () => {
                await builder.makeCopy(originalName);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
                await builder.getRenamePencil(copyName).click({ force: true });
            });

            let overlongInput = '';
            await test.step('Verify the input carries maxlength=30 and truncates longer input', async () => {
                const input = page.locator('input[maxlength="30"]').first();
                await expect(input).toBeVisible();
                await expect(input).toHaveAttribute('maxlength', '30');

                overlongInput = 'A'.repeat(40);
                await input.fill(overlongInput);
                const actualValue = await input.inputValue();
                expect(actualValue.length).toBeLessThanOrEqual(30);
                await input.press('Enter');
            });

            await test.step('Clean up the disposable (renamed) copy', async () => {
                const truncatedName = overlongInput.slice(0, 30);
                await builder.deleteCard(truncatedName);
                await expect(builder.getCardByName(truncatedName)).toHaveCount(0, { timeout: 10000 });
            });
        });

        // ========== TC_NO_0708 =====================
        // TC_NO_0708 = Verify submitting an empty rename field is rejected and the previous name
        // is retained
        // Priority   = Low
        // Confirmed live 2026-07-28: clearing the field and pressing Enter does not save a blank
        // name - the card keeps its last name. Uses a disposable copy so the rename never touches
        // a real template.
        // =========================================
        test('TC_NO_0708: Verify submitting an empty rename field is rejected and the previous name is retained', async () => {
            const originalName = await builder.getFirstOriginalCardName();
            const copyName = `Copy of ${originalName}`;

            await test.step('Create a disposable copy and open its rename field', async () => {
                await builder.makeCopy(originalName);
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 10000 });
                await builder.openRenamePencil(copyName);
            });

            await test.step('Clear the field, press Enter, and verify the name is unchanged', async () => {
                const input = builder.getActiveRenameInput();
                await input.fill('');
                expect(await input.inputValue()).toBe('');
                await input.press('Enter');
                await expect(builder.getCardByName(copyName)).toBeVisible({ timeout: 5000 });
            });

            await test.step('Clean up the disposable copy', async () => {
                await builder.deleteCard(copyName);
                await expect(builder.getCardByName(copyName)).toHaveCount(0, { timeout: 10000 });
            });
        });
    });

});
