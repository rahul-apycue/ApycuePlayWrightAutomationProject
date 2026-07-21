import { CreateHotelMasterPage } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';
/**
 * END-TO-END (E2E) TESTS
 *
 * These tests simulate real user journeys from start to finish.
 * Each test covers a complete workflow â€” not individual page checks.
 *
 * COMPARISON WITH SELENIUM:
 * Selenium  â†’ End-to-end tests in a separate TestNG suite (regression suite)
 * Playwright â†’ test.describe with full flows, using page objects from all pages
 *
 * HOW TO RUN ONLY E2E TESTS:
 *   npx playwright test e2e.spec.ts
 *
 * HOW TO RUN ALL TESTS EXCEPT E2E:
 *   npx playwright test --ignore=e2e.spec.ts
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { CREDENTIALS, PATTERNS, SEARCH, TEXT } from '../shared/test-data';

test.describe('End-to-End Tests', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let hotelSearchPage: any;
let createHotelPage: any;
let hotelGoogleSearch: any;
let hotelOnboarding: any;

test.beforeEach(async ({ page }) => {
    loginPage        = new LoginPage(page);
    loginChoicePage  = new LoginChoicePage(page);
    dashboardPage    = new DashboardPage(page);
    hotelSearchPage  = new CreateHotelMasterPage(page).hotelSearch;
    createHotelPage  = new CreateHotelMasterPage(page).createHotel;
    hotelGoogleSearch = new CreateHotelMasterPage(page).hotelGoogleSearch;
    hotelOnboarding  = new CreateHotelMasterPage(page).hotelOnboarding;
});

// E2E FLOW 1 â€” Admin: Login â†’ Back Office Dashboard
// E2E FLOW 2 â€” Hotel Login Search Flow
// E2E FLOW 3 â€” Create Hotel: Tenant Search â†’ Google Search â†’ Onboarding Form
// E2E FLOW 4 â€” Restricted User Access Flow
// E2E FLOW 5 â€” Session Management
});





