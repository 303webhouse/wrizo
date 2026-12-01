// HER PINS AND A PIN'S OWN MENU, LIVE (Nick, Nov 30; the Wrizors' round 5; Fable Nov 30, 5:07 pm). Signed out. Two loose pages and a loose board; she is on the newer page.
//   P1  her FIRST page (the oldest) is pinned for her: honey, the gold-brown edge, a leaf. It is the only pin
//   P2  a Page's row (Pages, Recent) and a Board's row carry the pin; pressing one puts a pin of that kind in the rail
//   P3  right-click on a pin opens its menu: its name; Show: Letters, Icon, Picture; eight icons; the swatches and "+"; Unpin; "Move by dragging". The page, its scroller and the editor do not move
//   P4  Escape closes it; the "..." button opens it again
//   P5  an icon, then Letters with her own letters, then a colour: the rail's box follows, and a reload keeps all three
//   P6  a pin dragged onto another stands before it, and a reload keeps the order
//   P7  clicking a Page pin takes her there, with one tap back
//   P8  Unpin takes it away; her first page, unpinned, is not pinned again after a reload
//   T1  Arbor and Flux draw the same pins and open the same menu
// Run (the Actions harness):  node apps/desktop/scripts/harness/pin-menu.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 700)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const PINS = "[...document.querySelectorAll('[data-reorg-rail] .wz-reorg-pin-cell')].map((c) => { const box = c.querySelector('.wz-reorg-box'); return { id: c.querySelector('[data-reorg-pin]').dataset.reorgPin, kind: c.dataset.pinKind, first: !!box && box.hasAttribute('data-first-pin'), bg: box && getComputedStyle(box).backgroundColor, edge: box && getComputedStyle(box).boxShadow, icon: box?.querySelector('[data-pin-icon]')?.dataset.pinIcon || null, text: box ? box.textContent : null }; })";
const MENU = "(() => { const m = document.querySelector('[data-pin-menu]'); if (!m) return null; const r = m.getBoundingClientRect(); return { id: m.dataset.pinMenu, name: m.querySelector('[data-pin-menu-name]').textContent, shows: [...m.querySelectorAll('[data-pin-show]')].map((b) => b.textContent), icons: [...m.querySelectorAll('[data-pin-icon-pick]')].map((b) => b.dataset.pinIconPick), swatches: m.querySelectorAll('[data-pin-colour]').length, plus: !!m.querySelector('[data-pin-own-colour]'), unpin: m.querySelector('[data-pin-unpin]')?.textContent, hint: m.querySelector('.wz-pin-menu-hint')?.textContent, on: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; })()";
const RECTS = "JSON.stringify(['.mode-page', '.mode-scroll', '.forward-only-editor'].map((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 10) / 10) : null; }))";
const click = async (app, sel, wait = 400) => { const hit = await app.evalJs(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
const centre = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
async function rightClick(app, sel) {
  const at = await centre(app, sel);
  if (!at) return false;
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 });
  await sleep(500);
  return true;
}
const escape = async (app) => { await app.key('Escape'); await sleep(400); };
// a drag the way the browser hands it to the app: dragstart on the source fills a DataTransfer, dragover and drop on the target read it
const drag = async (app, from, onto) => { await app.evalJs(`(() => { const src = document.querySelector(${q(from)}), to = document.querySelector(${q(onto)}); if (!src || !to) return false; const dt = new DataTransfer(); const r = to.getBoundingClientRect(); const at = { bubbles: true, cancelable: true, dataTransfer: dt, clientX: r.left + r.width / 2, clientY: r.top + 2 }; src.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt })); to.dispatchEvent(new DragEvent('dragover', at)); to.dispatchEvent(new DragEvent('drop', at)); return true; })()`); await sleep(600); };

async function load(app, theme) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-pg-2', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/pg-2'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-docs]') && !!document.querySelector('.forward-only-editor')", { label: 'the rail and the page', timeout: 20000 }).catch(() => {});
  await sleep(1200);
}
const cell = (id) => `[data-reorg-rail] [data-reorg-pin="${id}"]`;
const wrap = (id) => `[data-reorg-rail] .wz-reorg-pin-cell:has([data-reorg-pin="${id}"])`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1536, 864);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'My first hundred words', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'pg-2', text: 'Second page', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'bd-1', text: 'Harbour board', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoPatchEntry('bd-1', { pageType: 'board', boxes: [] }); window.wrizoFlushNow(); null");

  const M = "(() => { const rail = document.querySelector('[data-reorg-rail]'); const rr = rail.getBoundingClientRect(); const R = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }; const cs = getComputedStyle(rail); return { rail: [Math.round(rr.top), Math.round(rr.height)], scroll: [rail.scrollHeight, rail.clientHeight], disp: cs.display + ' ' + cs.flexDirection + ' ' + cs.overflowY + ' gap ' + cs.rowGap + ' pad ' + cs.paddingTop + '/' + cs.paddingBottom, parts: [...rail.children].map((c) => [c.className.replace('wz-strip-section ', ''), ...R(c), getComputedStyle(c).flexShrink, getComputedStyle(c).marginTop, getComputedStyle(c).marginBottom, [...c.querySelectorAll('.wz-strip-item')].map((b) => b.getBoundingClientRect().height + '/' + b.scrollHeight).join(' ')]) }; })()";
  for (const h of [706, 864]) {
    await app.emulateDpr(1, 1536, h);
    for (const theme of ['machina', 'plateau', 'flux']) {
      await load(app, theme);
      console.log('MEASURE ' + theme + ' ' + h + ' pins ' + JSON.stringify(await app.evalJs(M)));
      await app.evalJs("const p = document.querySelector('[data-reorg-rail] .wz-reorg-pins'); if (p) p.style.display = 'none'; null"); await sleep(300);
      console.log('MEASURE ' + theme + ' ' + h + ' nopins ' + JSON.stringify(await app.evalJs(M)));
    }
  }
  ok('measure', false, 'on purpose');
});

const EXPECTED = 10;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nPIN-MENU VERIFY: PASS (${checks.length} checks)`
  : `\nPIN-MENU VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
