import assert from 'node:assert/strict';
import { APP_PACKAGE, restartApp } from '../helpers.js';

const COUNTRY = 'Ukraine';

describe('Views -> Auto Complete -> 1. Screen Top', () => {
    beforeEach(async () => {
        await restartApp();
    });

    it('переходить на екран різними стратегіями пошуку', async () => {
        // 1) accessibility id (content-desc)
        await $('~Views').click();

        // 2) XPath
        await $('//android.widget.TextView[@content-desc="Auto Complete"]').click();

        // 3) Android UiAutomator (UiSelector)
        await $('android=new UiSelector().text("1. Screen Top")').click();

        const field = await $(`id=${APP_PACKAGE}:id/edit`);
        await field.waitForDisplayed();
        assert.ok(await field.isDisplayed(), 'текстове поле не відображається');
    });

    it('знаходить одне й те саме текстове поле різними стратегіями', async () => {
        await $('~Views').click();
        await $('~Auto Complete').click();
        await $('~1. Screen Top').click();

        const byId = await $(`id=${APP_PACKAGE}:id/edit`);
        const byXpath = await $(`//android.widget.AutoCompleteTextView[@resource-id="${APP_PACKAGE}:id/edit"]`);
        const byUiSelector = await $(`android=new UiSelector().resourceId("${APP_PACKAGE}:id/edit")`);
        const byClass = await $('android.widget.AutoCompleteTextView');

        await byId.waitForDisplayed();
        for (const el of [byXpath, byUiSelector, byClass]) {
            assert.ok(await el.isExisting(), `елемент не знайдено: ${el.selector}`);
            // Appium повертає той самий elementId для того самого UI-елемента
            assert.equal(el.elementId, byId.elementId);
        }
    });

    it('вводить назву країни і перевіряє її через assert', async () => {
        await $('~Views').click();
        await $('~Auto Complete').click();
        await $('~1. Screen Top').click();

        const field = await $(`id=${APP_PACKAGE}:id/edit`);
        await field.waitForDisplayed();
        await field.setValue(COUNTRY);

        assert.equal(await field.getText(), COUNTRY);
    });

    it('обирає країну з випадаючого списку підказок', async () => {
        await $('~Views').click();
        await $('~Auto Complete').click();
        await $('~1. Screen Top').click();

        // список підказок — окреме спливаюче вікно; без цього налаштування
        // UiAutomator бачить лише активне вікно застосунку
        await driver.updateSettings({ enableMultiWindows: true });

        const field = await $(`id=${APP_PACKAGE}:id/edit`);
        await field.click(); // фокус потрібен, щоб AutoCompleteTextView показав підказки
        await field.setValue('Ukr');

        // XPath шукає по всьому дереву (з усіма вікнами), а UiSelector — лише в активному вікні
        const suggestion = await $(
            `//android.widget.TextView[@resource-id="android:id/text1" and @text="${COUNTRY}"]`);
        await suggestion.waitForDisplayed();
        await suggestion.click();

        assert.equal(await field.getText(), COUNTRY);
        await driver.updateSettings({ enableMultiWindows: false });
    });
});
