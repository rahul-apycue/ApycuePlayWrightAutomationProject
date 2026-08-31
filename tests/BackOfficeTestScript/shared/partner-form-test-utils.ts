import { Page, Locator } from '@playwright/test';

/**
 * Shared between Manage Reseller and White Label Partner spec files — both page objects
 * expose an identical set of Create/Edit form-field locators and the same combobox-select
 * method. Manage Reseller has one extra field (Commission) with no White Label Partner
 * equivalent; callers fill that separately after calling fillPartnerForm.
 */
export interface PartnerFormPageObject {
    businessNameInput: Locator;
    contactNameInput: Locator;
    emailInput: Locator;
    phoneInput: Locator;
    websiteInput: Locator;
    fullAddressInput: Locator;
    countryCombobox: Locator;
    selectComboboxOption(combobox: Locator, optionText: string): Promise<void>;
    stateInput: Locator;
    zipCodeInput: Locator;
}

export type PartnerFormData = {
    businessName: string;
    contactName: string;
    email: string;
    phone: string;
    website: string;
    fullAddress: string;
    state: string;
    zipCode: string;
    country: string;
};

export async function fillPartnerForm(pageObj: PartnerFormPageObject, data: PartnerFormData) {
    await pageObj.businessNameInput.fill(data.businessName);
    await pageObj.contactNameInput.fill(data.contactName);
    await pageObj.emailInput.fill(data.email);
    await pageObj.phoneInput.fill(data.phone);
    await pageObj.websiteInput.fill(data.website);
    await pageObj.fullAddressInput.fill(data.fullAddress);
    if (await pageObj.countryCombobox.isVisible().catch(() => false)) {
        await pageObj.selectComboboxOption(pageObj.countryCombobox, data.country);
    }
    await pageObj.stateInput.fill(data.state);
    await pageObj.zipCodeInput.fill(data.zipCode);
}

/**
 * Shared Deactivate/Reactivate reason-modal submit helpers — same Radix dialog pattern
 * on Manage Reseller and White Label Partner (also Manage Hotels / Users, which drive the
 * dialog through ManageHotelsPage/UserManagementPage methods instead of these free functions).
 */
export async function submitDeactivateReason(page: Page) {
    const dialog = page.getByRole('dialog').first();
    if (await dialog.isVisible().catch(() => false)) {
        const reasonCombobox = dialog.getByRole('combobox').first();
        if (await reasonCombobox.isVisible().catch(() => false)) {
            await reasonCombobox.click();
            const other = page.getByRole('option', { name: /^Other$/i }).first();
            if (await other.isVisible().catch(() => false)) {
                await other.click();
            }
        }
        const reasonInput = dialog.getByRole('textbox', { name: /Please specify|reason|note|comment/i }).first();
        if (await reasonInput.isVisible().catch(() => false)) {
            await reasonInput.fill('Testing purpose');
        }
        const confirm = dialog.getByRole('button', { name: /Confirm|Deactivate|Continue|Submit/i }).first();
        if (await confirm.isVisible().catch(() => false)) {
            await confirm.click();
        }
    } else {
        const confirm = page.getByRole('button', { name: /Confirm|Deactivate|Continue|Submit/i }).first();
        if (await confirm.isVisible().catch(() => false)) {
            await confirm.click();
        }
    }
    await page.waitForTimeout(1200);
}

export async function submitReactivateReason(page: Page) {
    const dialog = page.getByRole('dialog').first();
    if (await dialog.isVisible().catch(() => false)) {
        const reasonCombobox = dialog.getByRole('combobox').first();
        if (await reasonCombobox.isVisible().catch(() => false)) {
            await reasonCombobox.click();
            const other = page.getByRole('option', { name: /^Other$/i }).first();
            if (await other.isVisible().catch(() => false)) {
                await other.click();
            } else {
                await page.keyboard.press('ArrowDown');
                await page.keyboard.press('Enter');
            }
        }
        const reasonInput = dialog.getByRole('textbox', { name: /Please specify|reason|note|comment/i }).first();
        if (await reasonInput.isVisible().catch(() => false)) {
            await reasonInput.fill('Testing purpose');
        }
        const confirm = dialog.getByRole('button', { name: /Confirm Reactivation|Reactivate|Confirm|Continue|Submit/i }).first();
        if (await confirm.isVisible().catch(() => false)) {
            await confirm.click();
        }
    }
    await page.waitForTimeout(1200);
}
