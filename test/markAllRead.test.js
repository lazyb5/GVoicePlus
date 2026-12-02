const test = require('node:test');
const assert = require('node:assert');
const { SOURCE } = require('../src/utils/markAllRead');

// The loop reads unread state from the row, and only ever clicks a row; it never writes to a message box.
test('mark-all-read looks for the unread dot and checks for a draft before switching', () => {
    assert.ok(SOURCE.includes('.unread-dot'));
    assert.ok(SOURCE.includes('draftOpen()'));
    assert.ok(!/\.value\s*=/.test(SOURCE), 'must not set any input value');
    assert.ok(!/textContent\s*=/.test(SOURCE), 'must not write text');
});
