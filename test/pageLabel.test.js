const test = require('node:test');
const assert = require('node:assert');
const { pageLabel } = require('../src/utils/titleBar');

test('the strip label is the part of the page title after the dash, without an unread count', () => {
    assert.strictEqual(pageLabel('Voice - Messages'), 'Messages');
    assert.strictEqual(pageLabel('(3) Voice - Voicemail'), 'Voicemail');
    assert.strictEqual(pageLabel('Voice'), 'Voice');
    assert.strictEqual(pageLabel(''), '');
    assert.strictEqual(pageLabel(undefined), '');
});

test('the label is short plain text', () => {
    assert.ok(pageLabel('Voice - ' + 'x'.repeat(500)).length <= 80);
});
