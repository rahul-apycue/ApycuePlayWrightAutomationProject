import { test } from '../shared/fixtures';
import { standardNavigationAssertions } from '../shared/standard-navigation';

const nav = standardNavigationAssertions(/\/backoffice\/manage-resellers/);

test.describe('Manage Reseller Page', () => {

test.describe('Manage Reseller - Navigation Tests', () => {

    // ========== TC_NO_0384 =====================
    // TC_NO_0384 = Verify dashboard menu navigates to Manage Reseller page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0384: Verify dashboard menu navigates to Manage Reseller page', async ({ page, manageResellerPage }) => {
        await nav.assertNavigated(page, manageResellerPage);
    });

    // ========== TC_NO_0385 =====================
    // TC_NO_0385 = Verify browser back and forward keep route stable for Manage Reseller
    // Priority   = Medium
    // =========================================
    test('TC_NO_0385: Verify browser back and forward keep route stable for Manage Reseller', async ({ page, manageResellerPage }) => {
        void manageResellerPage;
        await nav.assertBackForwardStable(page);
    });

    // ========== TC_NO_0386 =====================
    // TC_NO_0386 = Verify refresh keeps authenticated user on Manage Reseller page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0386: Verify refresh keeps authenticated user on Manage Reseller page', async ({ page, manageResellerPage }) => {
        await nav.assertRefreshStable(page, manageResellerPage);
    });
});

});
