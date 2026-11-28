/**********************************************************************************************************************
 * The custom title bar used on Windows and Linux (macOS keeps its native title bar and menu bar).
 *
 * The window is created with a hidden native title bar plus Electron's "title bar overlay", so the minimise / maximise /
 * close buttons stay native (snap layouts, resizing and dragging keep working) and take their colours from the theme.
 * The strip behind them is a small page (src/pages/titlebar.html) that shows the File / Edit / View / Help labels; clicking
 * one opens the matching submenu of the application's existing menu as a native popup, so every action and shortcut
 * stays defined in one place (main.js).
 **********************************************************************************************************************/

const path = require('path');

const HEIGHT = 32;   // px, the strip and the overlay buttons

const isMac = process.platform === 'darwin';
// Every platform uses it; on macOS it is only the coloured, draggable strip (the native menu bar stays).
const enabled = () => true;

// The strip's colours for a theme palette (see themePalette.js); null palette = the default light look.
function colours(palette) {
    return palette
        ? { bg: (isMac && palette.card) || palette.bg, fg: palette.fg, hover: palette.surface }   // macOS: match the page's top bar (the theme's card colour, which Google's page uses as its background)
        : { bg: '#ffffff', fg: '#202124', hover: '#e8eaed' };
}

// BrowserWindow options that hide the native title bar and keep native, themed caption buttons.
function windowOptions(palette) {
    const c = colours(palette);
    if (isMac) { return { titleBarStyle: 'hidden', trafficLightPosition: { x: 12, y: 10 } }; }   // no caption-button overlay on macOS
    return { titleBarStyle: 'hidden', titleBarOverlay: { color: c.bg, symbolColor: c.fg, height: HEIGHT } };
}

// Recolours the caption buttons of an existing window (call when the theme changes).
function applyOverlay(win, palette) {
    if (isMac || !win || win.isDestroyed()) { return; }   // the overlay API is Windows/Linux only
    const c = colours(palette);
    win.setTitleBarOverlay({ color: c.bg, symbolColor: c.fg, height: HEIGHT });
}

// The page for the strip, with the colours passed in the query string so it never shows unthemed.
function pageFile() { return path.join(__dirname, '..', 'pages', 'titlebar.html'); }
function pageQuery(palette) {
    const c = colours(palette);
    return { bg: c.bg, fg: c.fg, hover: c.hover, mac: isMac ? '1' : '0' };
}

// The strip's page label on macOS: Google's title looks like "(3) Voice - Messages"; show just "Messages".  Plain text, short.
function pageLabel(title) {
    const t = String(title || '').replace(/^\(\d+\)\s*/, '').trim();
    const i = t.lastIndexOf(' - ');
    return (i >= 0 ? t.slice(i + 3) : t).trim().slice(0, 80);
}

// Opens top-level menu number `index` of `menu` as a popup just under the label, at (x, y) in window coordinates.
function popupMenu(win, menu, index, x, y, onClosed) {
    const item = menu && menu.items[index];
    if (!item || !item.submenu) { return; }
    item.submenu.popup({ window: win, x: Math.round(x), y: Math.round(y), callback: onClosed });
}

module.exports = { pageLabel, HEIGHT, enabled, colours, windowOptions, applyOverlay, pageFile, pageQuery, popupMenu };
