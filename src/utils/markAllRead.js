// "Mark all as read" (File menu).  Google Voice marks a conversation read when it is opened, so this opens each unread
// row on the Messages, Calls, Voicemail and Spam lists in turn, then goes back to the tab you were on.  While it runs a
// panel covers the window, so the switching is not shown.  It stops, and says why, when the open conversation has unsent
// text (switching drops it).  A row that will not clear is skipped for the rest of its list.  Archive is not touched.
// Nothing is typed into or cleared in any message box.

// Runs INSIDE the Google Voice page (it is stringified and executed there), so it must be self-contained.
async function pageMarkAllRead(maxThreads, waitMs, tabs) {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const rows = () => Array.from(document.querySelectorAll('gv-thread-list-item'));
    const isUnread = (row) => !!row.querySelector('.unread-dot');
    const keyOf = (row) => Array.from(row.querySelectorAll('gv-annotation, .timestamp'))
        .map((el) => (el.textContent || '').trim()).join('|');
    const navItem = (name) => document.querySelector(`gv-side-nav a.navListItem[aria-label^='${name}']`);
    const draftOpen = () => {
        const box = document.querySelector("gv-message-entry textarea, gv-message-entry [contenteditable='true']");
        return !!box && ((box.value || box.textContent || '').trim().length > 0);
    };
    const activeName = () => {
        const a = document.querySelector("gv-side-nav a.navListItem[aria-current='page'], gv-side-nav a.navListItem.active");
        return a ? (a.getAttribute('aria-label') || '').split(':')[0].trim() : null;
    };

    // Only tabs whose sidebar label shows unread items are opened ("Spam: 1 unread"); the rest are skipped.
    const hasUnread = (name) => { const a = navItem(name); return !!a && /\d+\s*unread/i.test(a.getAttribute('aria-label') || ''); };
    const toVisit = tabs.filter(hasUnread);
    if (toVisit.length === 0) { return { results: [], stop: null, total: 0, nothing: true }; }

    // The cover: the page's own background and text colour, so it looks like the page is simply still.
    const panel = document.createElement('div');
    const note = document.createElement('div');
    const pageEl = document.querySelector('.messaging-view, gv-threads-view') || document.body;
    panel.id = 'gvp-mark-all-cover';
    panel.setAttribute('role', 'status');
    panel.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;'
        + `background:${getComputedStyle(pageEl).backgroundColor};color:${getComputedStyle(document.body).color};font:16px system-ui,sans-serif;`;
    let cancelled = false;
    const cancel = document.createElement('button');
    cancel.textContent = 'Cancel';
    cancel.style.cssText = 'margin-left:16px;padding:6px 14px;font:inherit;color:inherit;background:transparent;'
        + 'border:1px solid currentColor;border-radius:16px;cursor:pointer;';
    cancel.addEventListener('click', () => { cancelled = true; cancel.disabled = true; cancel.textContent = 'Cancelling…'; });
    note.textContent = 'Marking as read…';
    panel.appendChild(note);
    panel.appendChild(cancel);
    document.body.appendChild(panel);
    const show = (text) => { note.textContent = text; };

    const openTab = async (name) => {
        const a = navItem(name);
        if (!a) { return false; }
        if (activeName() !== name) { a.click(); }
        for (let i = 0; i < 40 && rows().length === 0; i++) { await sleep(250); }
        await sleep(waitMs);
        return true;
    };

    const start = activeName();
    const results = [];
    let stop = null;
    let total = 0;

    try {
        for (const name of toVisit) {
            if (cancelled) { break; }
            if (!(await openTab(name))) { results.push({ tab: name, marked: 0, reason: 'tab not found' }); continue; }
            let marked = 0;
            let reason = 'done';
            const tried = new Set();
            while (total < maxThreads && !cancelled) {
                const row = rows().find(isUnread);
                if (!row) { break; }
                if (draftOpen()) { reason = 'The open conversation has unsent text'; stop = { tab: name, reason }; break; }
                const key = keyOf(row);
                if (tried.has(key)) { reason = 'A conversation would not clear'; break; }
                tried.add(key);
                (row.querySelector('.container') || row).click();
                await sleep(waitMs);
                marked++;
                total++;
                show(`Marking as read… ${total}`);
            }
            if (total >= maxThreads && reason === 'done') { reason = 'Stopped at the limit'; }
            if (cancelled && reason === 'done') { reason = 'Cancelled'; stop = { tab: name, reason }; }
            results.push({ tab: name, marked, reason });
            if (stop) { break; }
        }
        if (start && activeName() !== start && navItem(start)) { navItem(start).click(); }
        return { results, stop, total };
    } finally {
        panel.remove();
    }
}

const MAX_THREADS = 200;
const WAIT_MS = 1200;
const TABS = ['Messages', 'Calls', 'Voicemail', 'Spam'];
const SOURCE = `(${pageMarkAllRead.toString()})(${MAX_THREADS}, ${WAIT_MS}, ${JSON.stringify(TABS)});`;

// Runs the loop on the Google Voice page and reports the result as a notification.
function run(page) {
    const { Notification } = require('electron');
    return page.webContents.executeJavaScript(SOURCE).then((result) => {
        const parts = result.results.map((r) => `${r.tab} ${r.marked}`).join(', ');
        const stopped = result.stop ? ` Stopped: ${result.stop.reason}.` : '';
        const nothingMarked = !result.stop && result.total === 0;
        const body = result.nothing || nothingMarked
            ? 'Nothing unread on Messages, Calls, Voicemail or Spam.'
            : `Marked as read: ${parts}.${stopped}`;
        new Notification({ title: 'Mark all as read', body }).show();
        console.log(`[markAllRead] ${body}`);
        return result;
    }).catch((e) => {
        console.log(`[markAllRead] failed: ${e && e.message}`);
    });
}

module.exports = { SOURCE, run, pageMarkAllRead };
