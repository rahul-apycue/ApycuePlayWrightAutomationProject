import { test } from '../shared/fixtures';
import { standardNavigationAssertions } from '../shared/standard-navigation';

const nav = standardNavigationAssertions(/\/backoffice\/manage-hotels/);

test.describe('Manage Hotels Page', () => {

test.describe('Manage Hotels - Navigation Tests', () => {

    // ========== TC_NO_0579 =====================
    // TC_NO_0579 = Verify dashboard menu navigates to Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0579: Verify dashboard menu navigates to Manage Hotels page', async ({ page, manageHotelsPage }) => {
        await nav.assertNavigated(page, manageHotelsPage);
    });

    // ========== TC_NO_0580 =====================
    // TC_NO_0580 = Verify browser back and forward keep route stable for Manage Hotels
    // Priority   = Medium
    // =========================================
    test('TC_NO_0580: Verify browser back and forward keep route stable for Manage Hotels', async ({ page, manageHotelsPage }) => {
        void manageHotelsPage;
        await nav.assertBackForwardStable(page);
    });

    // ========== TC_NO_0581 =====================
    // TC_NO_0581 = Verify refresh keeps authenticated user on Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0581: Verify refresh keeps authenticated user on Manage Hotels page', async ({ page, manageHotelsPage }) => {
        await nav.assertRefreshStable(page, manageHotelsPage);
    });
});

});
