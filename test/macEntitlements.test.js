const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

// The packaged Mac app runs with hardened runtime, so macOS denies the microphone unless the
// app carries the audio-input entitlement. Electron's default entitlements do not include it.
test('Mac build has hardened runtime and an entitlements file', () => {
    const mac = pkg.build.mac;
    assert.strictEqual(mac.hardenedRuntime, true);
    assert.strictEqual(mac.entitlements, 'build/entitlements.mac.plist');
    assert.strictEqual(mac.entitlementsInherit, 'build/entitlements.mac.plist');
});

test('Mac entitlements grant audio input', () => {
    const plist = fs.readFileSync(path.join(root, mac().entitlements), 'utf8');
    const key = '<key>com.apple.security.device.audio-input</key>';
    assert.ok(plist.includes(key), 'audio-input key missing');
    assert.match(plist, new RegExp(key + '\\s*<true/>'));
});

function mac() { return pkg.build.mac; }
