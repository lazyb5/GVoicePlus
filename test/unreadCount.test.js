const test = require('node:test');
const assert = require('node:assert');
const { COUNT_EXPR } = require('../src/utils/unreadWatcher');

// A tiny stand-in for the Google Voice page: the side nav's links (each with an aria-label), drawn twice like the real
// page (icon rail and drawer), and optionally some old-style badge elements.
const item = (label) => ({ getAttribute: (n) => (n === 'aria-label' ? label : null) });
const run = (labels, badges = []) => {
    const links = labels.concat(labels).map(item);
    const doc = {
        querySelector: (sel) => (sel === 'gv-side-nav' ? {} : null),
        querySelectorAll: (sel) => (sel.includes('a.navListItem') ? links : sel.includes('.navItemBadge') ? badges : []),
    };
    return new Function('document', `return ${COUNT_EXPR}`)(doc);
};

test('unread spam is not counted, even with no divider in the nav', () => {
    assert.strictEqual(run(['Calls', 'Messages', 'Voicemail', 'Archive', 'Spam: 18 unread']), 0);
});

test('Calls, Messages and Voicemail still add up, and Spam/Archive/Trash are left out', () => {
    assert.strictEqual(run(['Calls: 1 unread', 'Messages: 2 unread', 'Voicemail: 3 unread', 'Archive: 4 unread', 'Spam: 18 unread', 'Trash: 5 unread']), 6);
});

test('the count is null while the page has no side nav', () => {
    const doc = { querySelector: () => null, querySelectorAll: () => [] };
    assert.strictEqual(new Function('document', `return ${COUNT_EXPR}`)(doc), null);
});

test('old-style badges: a Spam badge is skipped, others still count', () => {
    const badge = (text, label) => ({ textContent: text, closest: () => item(label) });
    assert.strictEqual(run(['Calls', 'Messages', 'Spam'], [badge('2', 'Messages'), badge('18', 'Spam')]), 2);
});
