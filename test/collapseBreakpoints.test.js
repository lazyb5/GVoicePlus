const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// Google switches its left navigation to a 56px icon rail above 1139px. Collapse must answer that breakpoint too,
// otherwise the rail stays open and its labels pop out on hover without closing.
test('collapse overrides every breakpoint that drives the sidebar layout', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'preload.js'), 'utf8');
    const m = src.match(/const FORCED = new Set\(\[([^\]]*)\]\)/);
    assert.ok(m, 'FORCED set not found');
    for (const q of ['(max-width: 999.99px)', '(max-width: 1019.99px)', '(max-width: 1139.99px)']) {
        assert.ok(m[1].includes(`'${q}'`), `missing ${q}`);
    }
});
