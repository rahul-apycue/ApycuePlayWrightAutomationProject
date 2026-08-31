import { test } from '../shared/fixtures';
import { standardNavigationAssertions } from '../shared/standard-navigation';

const nav = standardNavigationAssertions(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);

test.describe('White Label Partner Page', () => {

test.describe('White Label Partner - Navigation Tests', () => {

    // ========== TC_NO_0394 =====================
    // TC_NO_0394 = Verify dashboard menu navigates to White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0394: Verify dashboard menu navigates to White Label Partner page', async ({ page, whiteLabelPartnerPage }) => {
        await nav.assertNavigated(page, whiteLabelPartnerPage);
    });

    // ========== TC_NO_0395 =====================
    // TC_NO_0395 = Verify browser back and forward keep route stable for White Label Partner
    // Priority   = Medium
    // =========================================
    test('TC_NO_0395: Verify browser back and forward keep route stable for White Label Partner', async ({ page, whiteLabelPartnerPage }) => {
        void whiteLabelPartnerPage;
        await nav.assertBackForwardStable(page);
    });

    // ========== TC_NO_0396 =====================
    // TC_NO_0396 = Verify refresh keeps authenticated user on White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0396: Verify refresh keeps authenticated user on White Label Partner page', async ({ page, whiteLabelPartnerPage }) => {
        await nav.assertRefreshStable(page, whiteLabelPartnerPage);
    });
});

});
