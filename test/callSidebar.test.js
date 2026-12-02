const test = require('node:test');
const assert = require('node:assert');
const { HIDE_DIALER_SIDEBAR_CSS } = require('../src/utils/cssInjector');

// While a call is active Google's sidebar contains .active-call-wrapper (the in-call controls). The hide rule
// must leave the sidebar visible in that case, otherwise calls ring with no way to see or hang up.
test('hidden dialer still shows the sidebar during an active call', () => {
    assert.ok(HIDE_DIALER_SIDEBAR_CSS.includes('gv-call-sidebar:not(:has(.active-call-wrapper))'));
});
