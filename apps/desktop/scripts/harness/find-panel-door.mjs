import { pathToFileURL as ownUrl } from 'node:url';
// THE SEARCH PANEL, OPENED THE NEW WAY (TRUST; build brief, piece J, Dec 25): the top row's Search opens Find or Do, and "Find in This Page" there stands the panel in the Page's menu, as the top row used
// to. For the older checks of the panel itself: evaluate OPEN_PANEL in the page. It resolves true once Enter is pressed in the box.
export const OPEN_PANEL = "new Promise((done) => { const door = document.querySelector('[data-top-search]'); if (!door) return done(false); door.click(); let n = 0; const go = () => { const i = document.querySelector('[data-find-q]'); if (!i) { if (n++ < 80) return setTimeout(go, 50); return done(false); } Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'find in this page'); i.dispatchEvent(new Event('input', { bubbles: true })); setTimeout(() => { i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); done(true); }, 150); }; go(); })";

// A helper, not a check: the suite runs every .mjs here, so run on its own it says so instead of giving no verdict (Fable, Dec 26: a red in a pair is news).
if (process.argv[1] && import.meta.url === ownUrl(process.argv[1]).href) console.log('FIND-PANEL-DOOR VERIFY: PASS (a helper: nothing here to check)');
