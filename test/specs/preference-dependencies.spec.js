import assert from 'node:assert/strict';
import { restartApp } from '../helpers.js';

const WIFI_NAME = 'Lab5-WiFi';

describe('Preference -> 3. Preference dependencies', () => {
    before(async () => {
        await restartApp();
        await $('~Preference').click();
        await $('~3. Preference dependencies').click();
    });

    it('пункт "WiFi settings" залежить від прапорця WiFi', async () => {
        const checkbox = await $('id=android:id/checkbox');
        const wifiSettings = await $('android=new UiSelector().text("WiFi settings")');

        // приводимо до вимкненого стану (налаштування зберігаються між запусками)
        if ((await checkbox.getAttribute('checked')) === 'true') {
            await checkbox.click();
        }
        assert.equal(await checkbox.getAttribute('checked'), 'false');
        assert.equal(await wifiSettings.isEnabled(), false);

        await checkbox.click();
        assert.equal(await checkbox.getAttribute('checked'), 'true');
        assert.equal(await wifiSettings.isEnabled(), true);
    });

    it('зберігає назву мережі у діалозі "WiFi settings"', async () => {
        await $('android=new UiSelector().text("WiFi settings")').click();

        const input = await $('id=android:id/edit');
        await input.waitForDisplayed();
        await input.setValue(WIFI_NAME);
        assert.equal(await input.getText(), WIFI_NAME);

        await $('id=android:id/button1').click(); // OK
        await input.waitForDisplayed({ reverse: true });

        // відкриваємо діалог ще раз — значення має зберегтися
        await $('android=new UiSelector().text("WiFi settings")').click();
        assert.equal(await $('id=android:id/edit').getText(), WIFI_NAME);
        await $('id=android:id/button2').click(); // Cancel
    });
});
