import path from 'node:path';

export const config = {
    runner: 'local',

    // Appium-сервер піднімає сам WebdriverIO (сервіс appium), порт за замовчуванням 4723
    port: 4723,
    services: [
        ['appium', {
            command: 'appium',            // береться з node_modules/.bin
            args: { relaxedSecurity: true, log: './logs/appium.log' },
        }],
    ],

    specs: ['./test/specs/**/*.js'],
    maxInstances: 1,

    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': 'Android Emulator',
        'appium:app': path.resolve('./app/ApiDemos-debug.apk'),
        'appium:appPackage': 'io.appium.android.apis',
        'appium:appActivity': '.ApiDemos',
        'appium:autoGrantPermissions': true,
        'appium:newCommandTimeout': 240,
    }],

    logLevel: 'warn',
    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 2,

    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 120000,
    },
};
