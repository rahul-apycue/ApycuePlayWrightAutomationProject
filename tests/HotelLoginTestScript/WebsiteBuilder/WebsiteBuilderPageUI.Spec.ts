import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Hotel Website Builder Page', () => {

    test.describe('UI Tests', () => {

        // ========== TC_NO_0701 =====================
        // TC_NO_0701 = Verify each template card displays its thumbnail badge, name, status,
        // dates, and the correct action buttons for its published state
        // Priority   = Medium
        // =========================================
        test('TC_NO_0701: Verify each template card displays its thumbnail badge, name, status, dates, and action buttons', async ({ websiteBuilderPage: builder }) => {
            const names = await builder.getCardNames();
            expect(names.length).toBeGreaterThan(0);

            await step('Verify a Template badge, Status/Created/Modified labels are shown per card', async () => {
                const firstCard = builder.getCards().first();
                await expect(firstCard.getByText(/^Template \d+$/)).toBeVisible();
                await expect(firstCard.getByText('Status:', { exact: true })).toBeVisible();
                await expect(firstCard.getByText('Created:', { exact: true })).toBeVisible();
                await expect(firstCard.getByText('Modified:', { exact: true })).toBeVisible();
            });

            await step('Verify the Published card shows Edit / Visit / Unpublish and no Delete button', async () => {
                const publishedName = await builder.getPublishedCardName();
                expect(publishedName).not.toBeNull();
                await expect(builder.getEditButton(publishedName!)).toBeVisible();
                await expect(builder.getVisitButton(publishedName!)).toBeVisible();
                await expect(builder.getUnpublishButton(publishedName!)).toBeVisible();
                await expect(builder.getDeleteButton(publishedName!)).toHaveCount(0);
            });

            await step('Verify an Unpublished card shows Edit / Preview / Publish and a Delete button', async () => {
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
