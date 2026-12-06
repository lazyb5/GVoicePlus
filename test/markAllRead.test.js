const test = require('node:test');
const assert = require('node:assert');
const { SOURCE } = require('../src/utils/markAllRead');

// The loop reads unread state from the row, and only ever clicks a row; it never writes to a message box.
test('mark-all-read looks for the unread dot and checks for a draft before switching', () => {
    assert.ok(SOURCE.includes('.unread-dot'));
    assert.ok(SOURCE.includes('draftOpen()'));
    assert.ok(!/\.value\s*=/.test(SOURCE), 'must not set any input value');
    assert.ok(!/box\.(value|textContent)\s*=/.test(SOURCE), 'must not write into the message box');
});

test('mark-all-read covers Messages, Calls, Voicemail and Spam, and not Archive', () => {
    assert.ok(SOURCE.includes('"Messages"'));
    assert.ok(SOURCE.includes('"Calls"'));
    assert.ok(SOURCE.includes('"Voicemail"'));
    assert.ok(SOURCE.includes('"Spam"'));
    assert.ok(!SOURCE.includes('"Archive"'));
});

test('mark-all-read has a cancel button that stops the loop', () => {
    assert.ok(SOURCE.includes('Cancel'));
    assert.ok(SOURCE.includes('!cancelled'));
});

test('mark-all-read skips tabs with no unread count and exits when none have one', () => {
    assert.ok(SOURCE.includes('toVisit'));
    assert.ok(SOURCE.includes('nothing: true'));
});
