// "Mark all as read" (File menu).  Google Voice marks a conversation read when it is opened, so this opens each unread
// conversation in turn.  It stops, and says why, when the open conversation has unsent text (switching conversations drops
// it), when the conversation list is not on screen, or when a conversation will not clear.  Nothing is typed into or
// cleared in any message box.

// Runs INSIDE the Google Voice page (it is stringified and executed there), so it must be self-contained.
async function pageMarkAllRead(maxThreads, waitMs) {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const text = (el) => (el ? (el.textContent || '').trim() : '');
    const rows = () => Array.from(document.querySelectorAll('gv-thread-list-item'));
    const isUnread = (row) => !!row.querySelector('.unread-dot');
    const keyOf = (row) => [
        text(row.querySelector('gv-annotation.participants')),
        text(row.querySelector('gv-annotation.preview')),
        text(row.querySelector('.timestamp'))
    ].join('|');
    const draftOpen = () => {
        const box = document.querySelector("gv-message-entry textarea, gv-message-entry [contenteditable='true']");
        if (!box) { return false; }
        return ((box.value || box.textContent || '').trim().length > 0);
    };

    if (rows().length === 0) { return { marked: 0, stopped: true, reason: 'Open Messages first' }; }

    let marked = 0;
    const tried = new Set();
    while (marked < maxThreads) {
        const row = rows().find(isUnread);
        if (!row) { return { marked, stopped: false, reason: 'done' }; }
        if (draftOpen()) { return { marked, stopped: true, reason: 'The open conversation has unsent text' }; }
        const key = keyOf(row);
        if (tried.has(key)) { return { marked, stopped: true, reason: 'A conversation would not clear' }; }
        tried.add(key);
        const target = row.querySelector('.container') || row;
        target.click();
        await sleep(waitMs);
        marked++;
    }
    return { marked, stopped: true, reason: 'Stopped at the limit' };
}

const MAX_THREADS = 200;
const WAIT_MS = 1200;
const SOURCE = `(${pageMarkAllRead.toString()})(${MAX_THREADS}, ${WAIT_MS});`;

// Runs the loop on the Google Voice page and reports the result as a notification.
function run(page) {
    const { Notification } = require('electron');
    return page.webContents.executeJavaScript(SOURCE).then((result) => {
        const body = result.reason === 'done'
            ? `Marked ${result.marked} conversation${result.marked === 1 ? '' : 's'} as read.`
            : `Marked ${result.marked} as read. Stopped: ${result.reason}.`;
        new Notification({ title: 'Mark all as read', body }).show();
        console.log(`[markAllRead] ${body}`);
        return result;
    }).catch((e) => {
        console.log(`[markAllRead] failed: ${e && e.message}`);
    });
}

module.exports = { SOURCE, run, pageMarkAllRead };
