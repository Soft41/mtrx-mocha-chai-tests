# Лабораторна робота №5 — Appium 2.0 + WebdriverIO v8

Автотести для Android-застосунку `ApiDemos-debug.apk` (Appium + UiAutomator2, WebdriverIO, Mocha, `node:assert`).

## Що перевіряється

- `test/specs/autocomplete.spec.js` — Views → Auto Complete → 1. Screen Top: пошук поля різними стратегіями (accessibility id, XPath, UiSelector, id, class name), введення назви країни, перевірка через assert, вибір країни зі списку підказок.
- `test/specs/app-alert-dialogs.spec.js` — App → Alert Dialogs: діалог OK/Cancel та діалог зі списком.
- `test/specs/preference-dependencies.spec.js` — Preference → 3. Preference dependencies: залежність WiFi settings від чекбокса, збереження введеного значення.

## Запуск

Потрібні Android SDK, запущений емулятор (або пристрій) і `JAVA_HOME`.

```
npm install
npm test
```

Appium піднімається автоматично сервісом `@wdio/appium-service` на порту 4723.

`scripts/screenshots.mjs` знімає скріншоти екранів для звіту в `screenshots/` (Appium має бути запущений окремо).

Звіт: `Звіт_ЛР5_Appium_WebdriverIO.docx`.
