// nomad-s4d-live.mjs - NOMAD S4d ON THE SCREEN (the browserless half is nomad-s4d.mjs). A night-room Doc of two Sections whose second Section has one kept goal:
//   V1  its stars in the margins are targets a pointer really hits, and none lies on her writing column
//   V2  the pointer on one redraws the figure's lines, faint, with "II · The orchard" in that margin, and the calm lifted; off it, both go
//   V3  a press plays that figure's reveal again
//   V4  the keyboard: one tab stop a side, and its focus does what the pointer does
//   V5  a right-click on a kept star opens that side's menu, as on the ground
//   V6  by day there are no stars, so no targets
// Run: node scripts/harness/nomad-s4d-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
process.env.WS_FLOURISH = '1';   // the sky is Nomad's flourish; the driver pins flourishes off unless a file asks
const WORDS = (n) => Array.from({ length: n }, (_, i) => ['she', 'walked', 'on', 'past', 'noon'][i % 5]).join(' ');
const FLOOR = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const SEED = 'kd-2|0|100words';

await withHarness(async (app) => {
  const ready = async () => { await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }); const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')"); if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`); };
  const room = async (r) => { await app.evalJs(`document.documentElement.setAttribute('data-room', '${r}')`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-room') === '${r === 'dark' ? 'dark' : 'light'}'`, { label: `the ${r} room`, timeout: 8000 }); };
  const state = () => app.evalJs(`(() => ({ lines: document.querySelectorAll('.nomad-shown-line').length, name: document.querySelector('.nomad-kept-name')?.textContent ?? '', lift: document.documentElement.hasAttribute('data-nomad-lift'), join: document.querySelectorAll('.nomad-join').length }))()`);
  // every target, and whether a pointer at its middle would hit it
  const targets = () => app.evalJs(`(() => {
    const ed = document.querySelector('.forward-only-editor').getBoundingClientRect();
    return [...document.querySelectorAll('.nomad-kept-star')].map((el) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      return { x, y, side: el.getAttribute('data-side'), tab: el.tabIndex, hit: document.elementFromPoint(x, y) === el, size: [r.width, r.height], onWords: r.right > ed.left && r.left < ed.right, label: el.getAttribute('aria-label') }; });
  })()`);
  const away = async () => { await app.mouseMove(683, 20); await sleep(500); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 20000 });
  await app.evalJs(`(() => {
    const W = window, doc = W.wrizoCreateProject('Atlas');
    W.wrizoCreateJournalPage({ id: 'kd-1', text: ${JSON.stringify(WORDS(30))}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'kd-2', text: ${JSON.stringify(WORDS(120))}, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 1 });
    W.wrizoPatchEntry('kd-2', ${JSON.stringify({ pageSettings: { ...FLOOR, name: 'The orchard', nomadSky: { goals: [{ seed: SEED, section: 'The orchard', figure: 'tree', at: '2026-04-02T00:00:00.000Z' }] } } })});
  })()`);
  await sleep(600);
  await app.evalJs("localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-mode-page-kd-2','drafting'); history.replaceState(null,'','/?reorg=1&nomad=1#/page/kd-2')");
  await app.reload();
  await ready();
  await room('dark');
  await sleep(3500);   // the doors' own layer reads the page's box again every two seconds

  // V1
  const all = await targets();
  ok('V1 the kept figure\'s stars in the margins are targets a pointer hits, 24 px, none on her words', all.length > 0 && all.every((t) => t.hit && !t.onWords && t.size[0] === 24 && t.size[1] === 24 && /The orchard/.test(t.label ?? '')), JSON.stringify({ n: all.length, bad: all.filter((t) => !t.hit || t.onWords).slice(0, 3) }));
  const first = all[0] ?? { x: 5, y: 5, side: 'left' };

  // V2
  await away();
  const before = await state();
  await app.mouseMove(first.x, first.y); await sleep(600);
  const on = await state();
  const nameBox = await app.evalJs("(() => { const n = document.querySelector('.nomad-kept-name'); if (!n) return null; const r = n.getBoundingClientRect(), ed = document.querySelector('.forward-only-editor').getBoundingClientRect(); return { onWords: r.right > ed.left && r.left < ed.right, inside: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.width > 0 }; })()");
  await away();
  const off = await state();
  ok('V2 the pointer on a star: its lines, faint, with "II · The orchard" in the margin and the calm lifted; off it, gone', before.lines === 0 && on.lines >= 8 && on.name === 'II · The orchard' && on.lift === true && on.join === 0 && !!nameBox && nameBox.inside && !nameBox.onWords && off.lines === 0 && off.name === '', JSON.stringify({ before, on, off, nameBox }));

  // V3
  await app.mouseMove(first.x, first.y); await sleep(200);
  await app.mouseDown(first.x, first.y); await app.mouseUp(first.x, first.y); await sleep(700);
  const played = await state();
  await away(); await sleep(3600);
  const after = await state();
  ok('V3 a press plays that figure\'s reveal again, and it ends by itself', played.join >= 8 && played.lift === true && after.join === 0 && after.lines === 0, JSON.stringify({ played, after }));

  // V4 (focus is the keyboard's own way in; nothing is pressed)
  const stops = ['left', 'right'].map((side) => all.filter((t) => t.side === side && t.tab === 0).length - (all.some((t) => t.side === side) ? 1 : 0));
  // the press above left its button focused, and focusing what already has focus says nothing: focus is let go first
  const held = await app.evalJs("(() => { const was = document.activeElement?.className ?? ''; document.activeElement?.blur(); return was; })()");
  await sleep(300);
  const landed = await app.evalJs("(() => { const b = document.querySelector('.nomad-kept-star[tabindex=\"0\"]'); b?.focus(); return !!b && document.activeElement === b; })()"); await sleep(500);
  const focused = await state();
  await app.evalJs('document.activeElement?.blur()'); await sleep(400);
  const blurred = await state();
  ok('V4 one tab stop a side, and its focus shows the lines and the name', stops[0] === 0 && stops[1] === 0 && landed === true && focused.lines >= 8 && focused.name === 'II · The orchard' && blurred.lines === 0, JSON.stringify({ stops, held, landed, focused, blurred }));

  // V5
  await app.mouseMove(first.x, first.y); await sleep(200);
  await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: first.x, y: first.y, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' });
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: first.x, y: first.y, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await sleep(1200);
  const menu = await app.evalJs(`(() => { const el = document.querySelector('${first.side === 'left' ? '.wz-sliver-panel' : '.wz-tutor-panel'}'); if (!el) return null; const r = el.getBoundingClientRect(); return r.width > 40 && r.right > 0 && r.left < innerWidth && getComputedStyle(el).visibility !== 'hidden'; })()`);
  ok('V5 a right-click on a kept star opens that side\'s menu', menu === true, JSON.stringify({ side: first.side, menu }));
  await app.evalJs("history.replaceState(null,'','/?reorg=1&nomad=1#/page/kd-2')");
  await app.reload(); await ready();

  // V6
  await room('light'); await sleep(3000);
  const day = await app.evalJs("({ targets: document.querySelectorAll('.nomad-kept-star').length, walk: document.querySelectorAll('.nomad-dent-kept').length })");
  ok('V6 by day there are no stars, so no targets', day.targets === 0 && day.walk > 0, JSON.stringify(day));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 6 ? 'NOMAD-S4D-LIVE VERIFY: PASS (6 checks)' : `NOMAD-S4D-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === 6 ? 0 : 1);
