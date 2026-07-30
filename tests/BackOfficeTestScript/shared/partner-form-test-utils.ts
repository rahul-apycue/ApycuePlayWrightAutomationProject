import { Page, Locator } from '@playwright/test';

/**
 * Shared between Manage Reseller and White Label Partner spec files — both page objects
 * expose an identical set of Create/Edit form-field locators and the same combobox-select
 * method. Manage Reseller has one extra field (Commission) with no White Label Partner
 * equivalent; callers fill that separately after calling fillPartnerForm.
 */
export interface PartnerFormPageObject {
    getBusinessNameInput(): Locator;
    getContactNameInput(): Locator;
    getEmailInput(): Locator;
    getPhoneInput(): Locator;
    getWebsiteInput(): Locator;
    getFullAddressInput(): Locator;
    getCountryCombobox(): Locator;
    selectComboboxOption(combobox: Locator, optionText: string): Promise<void>;
    getStateInput(): Locator;
    getZipCodeInput(): Locator;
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
    await pageObj.getBusinessNameInput().fill(data.businessName);
    await pageObj.getContactNameInput().fill(data.contactName);
    await pageObj.getEmailInput().fill(data.email);
    await pageObj.getPhoneInput().fill(data.phone);
    await pageObj.getWebsiteInput().fill(data.website);
    await pageObj.getFullAddressInput().fill(data.fullAddress);
    if (await pageObj.getCountryCombobox().isVisible().catch(() => false)) {
        await pageObj.selectComboboxOption(pageObj.getCountryCombobox(), data.country);
    }
    await pageObj.getStateInput().fill(data.state);
    await pageObj.getZipCodeInput().fill(data.zipCode);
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
