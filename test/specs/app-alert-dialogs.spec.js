import assert from 'node:assert/strict';
import { restartApp } from '../helpers.js';

describe('App -> Alert Dialogs', () => {
    beforeEach(async () => {
        await restartApp();
        await $('~App').click();
        await $('~Alert Dialogs').click();
    });

    it('показує діалог з повідомленням і закриває його кнопкою OK', async () => {
        await $('~OK Cancel dialog with a message').click();

        const title = await $('id=android:id/alertTitle');
        await title.waitForDisplayed();
        assert.match(await title.getText(), /Lorem ipsum/);

        await $('id=android:id/button1').click(); // OK
        await title.waitForDisplayed({ reverse: true });
        assert.equal(await title.isExisting(), false);
    });

    it('у діалозі зі списком обирає пункт і показує його', async () => {
        await $('~List dialog').click();
        await $('id=android:id/select_dialog_listview').waitForDisplayed();

        const items = await $$('id=android:id/text1');
        assert.equal(items.length, 4);
        assert.equal(await items[0].getText(), 'Command one');

        await items[2].click(); // "Command three"

        const message = await $('id=android:id/message');
        await message.waitForDisplayed();
        assert.equal(await message.getText(), 'You selected: 2 , Command three');
    });
});
