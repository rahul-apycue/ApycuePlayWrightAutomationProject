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

    test.describe('UI Tests', () => {

        // ========== TC_NO_0701 =====================
        // TC_NO_0701 = Verify each template card displays its thumbnail badge, name, status,
        // dates, and the correct action buttons for its published state
        // Priority   = Medium
        // =========================================
        test('TC_NO_0701: Verify each template card displays its thumbnail badge, name, status, dates, and action buttons', async ({ page }) => {
            const names = await builder.getCardNames();
            expect(names.length).toBeGreaterThan(0);

            await test.step('Verify a Template badge, Status/Created/Modified labels are shown per card', async () => {
                const firstCard = builder.getCards().first();
                await expect(firstCard.getByText(/^Template \d+$/)).toBeVisible();
                await expect(firstCard.getByText('Status:', { exact: true })).toBeVisible();
                await expect(firstCard.getByText('Created:', { exact: true })).toBeVisible();
                await expect(firstCard.getByText('Modified:', { exact: true })).toBeVisible();
            });

            await test.step('Verify the Published card shows Edit / Visit / Unpublish and no Delete button', async () => {
                const publishedName = await builder.getPublishedCardName();
                expect(publishedName).not.toBeNull();
                await expect(builder.getEditButton(publishedName!)).toBeVisible();
                await expect(builder.getVisitButton(publishedName!)).toBeVisible();
                await expect(builder.getUnpublishButton(publishedName!)).toBeVisible();
                await expect(builder.getDeleteButton(publishedName!)).toHaveCount(0);
            });

            await test.step('Verify an Unpublished card shows Edit / Preview / Publish and a Delete button', async () => {
                let target = names[0];
                for (const n of names) {
                    if (await builder.getCardStatus(n) === 'Unpublished') { target = n; break; }
                }
                await expect(builder.getEditButton(target)).toBeVisible();
                await expect(builder.getPreviewButton(target)).toBeVisible();
                await expect(builder.getPublishButton(target)).toBeVisible();
                await expect(builder.getDeleteButton(target)).toBeVisible();
            });
        });
    });

});
