// nomad-s2b-live.mjs - NOMAD S2b IN A BROWSER (Fable, Dec 2, 11:14 pm: "Before S3: try the five things you list in a browser (Esc, keyboard focus, long-press, folding on leave, Rail names off)").
// A fresh device asks for Nomad (?nomad=1, the reorg on), takes a Page in Draft, and every gesture below is real input (CDP mouse, keys and touch), read from what is on screen:
//   P0   at rest the rail is folded away and one mode shows, with the cairn on the page.
//   A1-A2  press: the cairn opens the rail; Esc folds it.
//   B1-B3  keyboard: Tab onto the cairn opens the rail; Enter carries the focus INTO it (the rail comes before the cairn in the page, so Tab alone could never reach it); Esc folds it.
//   C1-C2  modes: a press on the one she is in blows the others out; Esc folds them.
//   D1-D2  a held touch (900 ms): on the cairn, on the mode she is in. NOTE: neither the box nor the hosted browser makes a long press of it (no `contextmenu` is heard, the lift is a tap), so these show that a
//          HELD touch opens them, not what a phone's own long press does; that is for a real device.
//   E1-E2  folding on leave: the pointer gone to her page, the rail folds back; a press on the page folds it too.
//   F1   Rail names off (Settings): the words go, the glyphs stay.
// Run: node scripts/harness/nomad-s2b-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const PAGE = 'nomad-live';
const ED = '.forward-only-editor';
const STATE = `(() => { const r = document.documentElement, rail = document.querySelector('.wz-reorg-rail'), tabs = [...document.querySelectorAll('.desk-mode-strip > [role=tab]')], at = document.activeElement;
  return { theme: r.getAttribute('data-theme'), here: r.getAttribute('data-nomad-here'), folds: r.hasAttribute('data-nomad-folds'), cairn: !!document.querySelector('.nomad-here'), rail: rail ? getComputedStyle(rail).visibility : null,
    shown: tabs.filter((t) => getComputedStyle(t).display !== 'none').length, tabs: tabs.length, onCairn: !!(at && at.matches && at.matches('.nomad-here')), inRail: !!(at && at.closest && at.closest('.wz-reorg-rail')) }; })()`;

await withHarness(async (app) => {
  const state = () => app.evalJs(STATE);
  const settle = () => sleep(700);   // the fold's own .25 s, and a little
  const centre = (sel) => app.evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const b = el.getBoundingClientRect(); return b.width ? { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) } : null; })()`);
  const press = async (sel) => { const p = await centre(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); return true; };
  const away = () => app.mouseMove(683, 300);
  const hold = async (sel) => {
    const p = await centre(sel); if (!p) return false;
    // a real held touch: finger down, 900 ms, finger up (the browser's own gesture recognizer makes the long press); what the page heard is kept for the line's detail
    await app.evalJs("window.__ev = []; if (!window.__evOn) { window.__evOn = 1; for (const t of ['pointerdown', 'pointercancel', 'pointerup', 'contextmenu', 'click', 'focusin']) addEventListener(t, (e) => window.__ev.push(t), true); }");
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] });
    await sleep(900);
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(150);
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
    return true;
  };
  const reset = async () => { await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await settle(); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: PAGE, text: 'The morning light came in low across the table, and she began to write.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/page/${PAGE}')`);
  await app.reload();
  await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs("document.querySelector('[data-mode-key=\"draft\"]')?.click()");
  await app.waitFor("document.querySelector('[data-mode-key=\"draft\"]')?.getAttribute('aria-selected') === 'true' && !!document.querySelector('.nomad-here')", { label: 'Draft, with the cairn', timeout: 12000 });
  await sleep(1600);
  await away(); await settle();

  let s = await state();
  ok('P0 at rest: Nomad, the cairn on the page, the rail folded away, one mode showing of several', s.theme === 'nomad' && s.cairn && s.folds && s.rail === 'hidden' && s.shown === 1 && s.tabs >= 4, JSON.stringify(s));

  await press('.nomad-here'); await settle(); s = await state();
  ok('A1 a press on the cairn opens the rail', s.here === 'open' && s.rail === 'visible', JSON.stringify(s));
  await app.key('Escape'); await settle(); s = await state();
  ok('A2 Esc folds it away', s.here === null && s.rail === 'hidden', JSON.stringify(s));
  await reset();

  // keyboard: from the last door that takes the Tab key, one real Tab lands on the cairn
  await app.evalJs("(() => { const d = [...document.querySelectorAll('.nomad-door[tabindex=\"0\"]')]; d[d.length - 1]?.focus(); })()");
  await app.key('Tab'); await settle(); s = await state();
  ok('B1 Tab onto the cairn opens the rail', s.onCairn && s.rail === 'visible', JSON.stringify(s));
  await app.typeKeys('\n'); await settle(); s = await state();   // a real Enter (key() sends no text, so it presses no button)
  ok('B2 Enter carries the focus into the rail', s.inRail && s.rail === 'visible', JSON.stringify(s));
  await app.key('Escape'); await settle(); s = await state();
  ok('B3 Esc folds it away from inside', s.rail === 'hidden' && !s.inRail, JSON.stringify(s));
  await reset();

  await press(".desk-mode-tab[aria-selected='true']"); await settle(); s = await state();
  ok('C1 a press on the mode she is in blows the others out', s.shown === s.tabs && s.tabs >= 4, JSON.stringify(s));
  await app.key('Escape'); await settle(); s = await state();
  ok('C2 Esc folds them back into hers', s.shown === 1, JSON.stringify(s));
  await reset();

  await hold('.nomad-here'); await settle(); s = await state();
  ok('D1 a held touch (900 ms) on the cairn opens the rail, and it stays open when the finger lifts', s.rail === 'visible', JSON.stringify({ ...s, heard: await app.evalJs('window.__ev') }));
  await reset();
  await hold(".desk-mode-tab[aria-selected='true']"); await settle(); s = await state();
  ok('D2 a held touch (900 ms) on the mode she is in blows the others out', s.shown === s.tabs, JSON.stringify({ ...s, heard: await app.evalJs('window.__ev') }));
  await reset();

  await press('.nomad-here'); await settle();
  await away(); await sleep(1600); s = await state();
  ok('E1 the pointer gone to her page, the rail folds back by itself', s.here === null && s.rail === 'hidden', JSON.stringify(s));
  await reset();
  await press('.nomad-here'); await settle();
  await app.mouseDown(683, 300); await app.mouseUp(683, 300); await settle(); s = await state();
  ok('E2 a press on her page folds it', s.here === null && s.rail === 'hidden', JSON.stringify(s));
  await reset();

  await press('.nomad-here'); await settle();
  await press(".wz-strip-foot .wz-strip-item[data-category='settings']");
  const sw = await app.waitFor("!!document.querySelector('[data-rail-names-switch]')", { label: 'the Rail names switch', timeout: 8000 }).then(() => true).catch(() => false);
  // PARKED (Dec 13: the rail's names are OFF until she turns them on - Nick, 2:58 am; Fable, 2:59 am - so this click would turn them ON). The line, verbatim:
  //  if (sw) { await app.evalJs("document.querySelector('[data-rail-names-switch]').click()"); await sleep(900); }
  if (sw) { await app.evalJs("(() => { const b = document.querySelector('[data-rail-names-switch]'); if (b && b.getAttribute('aria-checked') === 'true') b.click(); })()"); await sleep(900); }
  const names = await app.evalJs(`(() => { const rail = document.querySelector('.wz-reorg-rail'); const item = rail && rail.querySelector(".wz-strip-item[data-category='reorg-docs']"); const label = item && item.querySelector('.wz-strip-label'), glyph = item && item.querySelector('.wz-strip-glyph'); if (!label || !glyph) return null;
    const b = label.getBoundingClientRect(), c = getComputedStyle(label), g = getComputedStyle(glyph, '::before'), gb = glyph.getBoundingClientRect();
    return { off: rail.getAttribute('data-rail-names'), labelW: Math.round(b.width), labelH: Math.round(b.height), display: c.display, mask: (g.maskImage || g.webkitMaskImage || 'none') !== 'none', glyphW: Math.round(gb.width) }; })()`);
  ok('F1 Rail names off: the words are not drawn, the glyphs are', sw && !!names && names.off === 'off' && (names.display === 'none' || names.labelW <= 2 || names.labelH <= 2) && names.mask && names.glyphW >= 16, JSON.stringify({ sw, names }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length >= 12 ? `NOMAD-S2B-LIVE VERIFY: PASS (${checks.length} checks)` : `NOMAD-S2B-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length >= 12 ? 0 : 1);
