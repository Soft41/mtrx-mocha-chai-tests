// Знімає скріншоти ключових екранів для звіту (Appium має бути запущений на 4723)
import { remote } from 'webdriverio';
import fs from 'node:fs';

const OUT = './screenshots';
fs.mkdirSync(OUT, { recursive: true });
const PKG = 'io.appium.android.apis';

const d = await remote({
    hostname: '127.0.0.1', port: 4723, logLevel: 'error',
    capabilities: {
        platformName: 'Android', 'appium:automationName': 'UiAutomator2',
        'appium:appPackage': PKG, 'appium:appActivity': '.ApiDemos',
    },
});
const shot = async (name) => { await d.pause(800); await d.saveScreenshot(`${OUT}/${name}.png`); };
const restart = async () => { await d.terminateApp(PKG); await d.activateApp(PKG); await d.$('~Views').waitForDisplayed(); };

try {
    await restart();
    await shot('01-main-menu');

    await d.$('~Views').click();
    await shot('02-views');
    await d.$('//android.widget.TextView[@content-desc="Auto Complete"]').click();
    await shot('03-auto-complete');
    await d.$('android=new UiSelector().text("1. Screen Top")').click();
    const field = await d.$(`id=${PKG}:id/edit`);
    await field.waitForDisplayed();
    await field.setValue('Ukraine');
    await d.hideKeyboard().catch(() => {});
    await shot('04-screen-top-ukraine');

    await d.updateSettings({ enableMultiWindows: true });
    await field.click();
    await field.setValue('Ukr');
    await d.$('//android.widget.TextView[@resource-id="android:id/text1" and @text="Ukraine"]').waitForDisplayed();
    await shot('05-suggestions');
    await d.updateSettings({ enableMultiWindows: false });

    await restart();
    await d.$('~App').click();
    await d.$('~Alert Dialogs').click();
    await shot('06-alert-dialogs');
    await d.$('~OK Cancel dialog with a message').click();
    await d.$('id=android:id/alertTitle').waitForDisplayed();
    await shot('07-ok-cancel-dialog');
    await d.$('id=android:id/button1').click();
    await d.$('~List dialog').click();
    await d.$('id=android:id/select_dialog_listview').waitForDisplayed();
    await shot('08-list-dialog');
    await (await d.$$('id=android:id/text1'))[2].click();
    await d.$('id=android:id/message').waitForDisplayed();
    await shot('09-list-selected');
    await d.$('id=android:id/button1').click().catch(() => {});

    await restart();
    await d.$('~Preference').click();
    await d.$('~3. Preference dependencies').click();
    const cb = await d.$('id=android:id/checkbox');
    if ((await cb.getAttribute('checked')) !== 'true') await cb.click();
    await shot('10-preference-wifi-on');
    await d.$('android=new UiSelector().text("WiFi settings")').click();
    await d.$('id=android:id/edit').waitForDisplayed();
    await shot('11-wifi-settings-dialog');
    await d.$('id=android:id/button2').click();
} finally {
    await d.deleteSession();
}
