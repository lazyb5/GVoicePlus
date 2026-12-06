const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// In the flat style the left sidebar must take the same colour as the flat thread list, not the page colour behind it.
test('flat style paints the sidebar with the flat background token', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'utils', 'cssInjector.js'), 'utf8');
    const m = src.match(/const ALT_VERSION_CSS = `([^`]*)`/);
    assert.ok(m, 'ALT_VERSION_CSS not found');
    assert.ok(/gv-side-nav[^{]*\{[^}]*var\(--mat-sys-background\)/.test(m[1]), 'sidebar is not painted with --mat-sys-background');
});
