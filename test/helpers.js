export const APP_PACKAGE = 'io.appium.android.apis';

/** Перезапускає застосунок, щоб кожен тест починався з головного меню. */
export async function restartApp() {
    await driver.terminateApp(APP_PACKAGE);
    await driver.activateApp(APP_PACKAGE);
    await $('~Views').waitForDisplayed();
}

/** Пункт списку ApiDemos за accessibility id (content-desc), з прокруткою за потреби. */
export async function openItem(name) {
    let item = await $(`~${name}`);
    if (!(await item.isExisting())) {
        // UiScrollable прокручує список, поки не знайде потрібний текст
        item = await $(
            `android=new UiScrollable(new UiSelector().scrollable(true))` +
            `.scrollIntoView(new UiSelector().description("${name}"))`
        );
    }
    await item.click();
}
