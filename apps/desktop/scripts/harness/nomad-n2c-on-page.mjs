// nomad-n2c-on-page.mjs - MENUS ON THE PAGE (round 2, D; picture 05a; Nick, Dec 18, note D: "replace the Front/Back handles with glyphs that stay anchored to the page in the same spot as the User has been
// used to"; Fable's add: a touch-only screen starts with it on). Nomad by day at 2560 x 1250, her Page; every press real (the pointer, keys and taps through CDP), read from what is on screen and saved:
//   O0  premise: Nomad by day, her Page, doors on both sides; "Menus on the Page" in Customize Nomad, off, nothing kept
//   O1  her press turns it on: the switch reads on, users.prefs.themeCustom.nomad.menusOnPage is 'on' in the saved record, <html data-nomad-on-page>
//   O2  the page's two handles wear his glyphs, 20 px, the Front menu's Text left of her words and the Back menu's Plan right of them; no arrow shown
//   O3  the points of light are scenery: a press on a door opens no menu, and no door is in the tab order or read out
//   O4  the Text glyph opens the Front menu beside the page (not floating), Esc folds it; the Plan glyph opens the Back menu beside the page (not floating)
//   O5  Ctrl+[ opens the Front menu beside the page, not floating
//   O6  her press again turns it off: nothing kept, the handles as they were, and a door opens the Front menu floating from it
//   O7  on a touch-only screen (no hover) with nothing kept, it is on: the switch reads on, the handles wear the glyphs; her tap turns it off and keeps that "off"
// Run: node scripts/harness/nomad-n2c-on-page.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-on-page';
const EXPECTED = 8;
const W = 2560, H = 1250;
const SWITCH = "[data-tc-row='menusOnPage'] [role='switch']";
// the saved record: the one prefs key, searched for the switch (and the record's themeCustom, so a wrong key reads as "no record", never as "nothing kept")
const KEPT = `(() => { const raw = localStorage.getItem('wrizo-reorg-prefs'); if (!raw) return { record: false };
  let rec; try { rec = JSON.parse(raw); } catch { return { record: false }; }
  let tc = null; const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 6) return; if (o.themeCustom && typeof o.themeCustom === 'object') tc = o.themeCustom; for (const v of Object.values(o)) walk(v, d + 1); }; walk(rec, 0);
  const n = tc && tc.nomad && typeof tc.nomad === 'object' ? tc.nomad : null; return { record: true, themeCustom: !!tc, value: n && 'menusOnPage' in n ? n.menusOnPage : '(none)' }; })()`;
// a handle: its box, its ::before (size, mask), whether its arrow shows; and the mask the stylesheet gives the menu's first tab
const GRIP = (sel, tab) => `(() => { const g = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!g) return null; const r = g.getBoundingClientRect(), b = getComputedStyle(g, '::before');
  const words = (document.querySelector('.forward-only-editor') || document.querySelector('.mode-page')).getBoundingClientRect();
  let want = null; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } for (const ru of rules) if (ru.selectorText && ru.selectorText.includes(${J(tab)}) && ru.selectorText.includes('::before')) want = ru.style.getPropertyValue('mask-image') || ru.style.getPropertyValue('-webkit-mask-image') || want; }
  const mask = b.webkitMaskImage || b.maskImage || '';
  return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), gw: parseFloat(b.width), gh: parseFloat(b.height), his: !!want && mask.replace(/\\s/g, '') === want.replace(/\\s/g, ''), arrow: [...g.children].some((c) => getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().width > 0), wordsLeft: Math.round(words.left), wordsRight: Math.round(words.right), seen: r.right > 0 && r.left < innerWidth }; })()`;
const MENU = (sel) => `(() => { const p = document.querySelector(${J(sel)}); if (!p) return null; const s = getComputedStyle(p); return { open: p.getAttribute('data-open'), shown: parseFloat(s.opacity) > 0.5 && s.visibility !== 'hidden', floatF: document.documentElement.getAttribute('data-nomad-front-at'), floatB: document.documentElement.getAttribute('data-nomad-back-at') }; })()`;
const DOORS = "[...document.querySelectorAll('.nomad-door')].map((d) => { const b = d.getBoundingClientRect(); return { side: d.getAttribute('data-side'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), w: Math.round(b.width), tab: d.tabIndex, hidden: d.getAttribute('aria-hidden') }; }).filter((d) => d.w > 0)";

await withHarness(async (app) => {
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(900); };
  const tap = async (p) => {
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }); await sleep(60);
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900); };
  const away = async () => { await app.mouseMove(Math.round(W / 2), 40); await sleep(300); };
  const reset = async () => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(600); };
  const spot = (sel) => app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const openRail = async () => { const sign = await spot('.nomad-here'); if (sign) await press({ x: sign.x - 4, y: sign.y }); await app.mouseMove(40, Math.round(H / 2)); await sleep(600); };
  const openPanel = async (how = press) => {
    if (!(await app.evalJs("!!document.querySelector('[data-tc-fold]')"))) { await openRail(); const th = await spot('.wz-reorg-rail .wz-strip-foot .wz-strip-item[data-category="theme"]'); if (th) await how(th); }
    await app.waitFor("!!document.querySelector('[data-tc-fold]')", { label: 'the Themes panel', timeout: 6000 }).catch(() => {});
    const fold = await app.evalJs("(() => { const f = document.querySelector('[data-tc-fold]'); return f && f.getAttribute('aria-expanded') !== 'true'; })()");
    if (fold) { const f = await spot('[data-tc-fold]'); if (f) await how(f); }
    await sleep(500); };
  const checked = () => app.evalJs(`(() => { const s = document.querySelector(${J(SWITCH)}); return s ? s.getAttribute('aria-checked') : null; })()`);
  const onPage = () => app.evalJs("document.documentElement.hasAttribute('data-nomad-on-page')");
  const highest = (ds, side) => ds.filter((d) => d.side === side).sort((a, b) => a.y - b.y)[0];

  await app.emulateDpr(1, W, H);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad-doors-named','1')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: PAGE, text: 'The morning light came in low across the table. '.repeat(30), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk again', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', 'light'); location.hash = '#/page/${PAGE}'`);
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page and the cairn', timeout: 20000 });
  await sleep(1800);
  await away();

  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
  const doors0 = await app.evalJs(DOORS);
  await openPanel();
  const c0 = await checked(), k0 = await app.evalJs(KEPT), a0 = await onPage();
  ok('O0 premise: Nomad by day, her Page, doors on both sides; "Menus on the Page" shown, off, nothing kept', worn[0] === 'nomad' && worn[1] === 'light' && doors0.some((d) => d.side === 'left') && doors0.some((d) => d.side === 'right') && c0 === 'false' && (!k0.record || k0.value === '(none)') && a0 === false, J({ worn, doors: doors0.length, c0, k0, a0 }));

  // O1: her press
  const sw = await spot(SWITCH);
  if (sw) await press(sw);
  const c1 = await checked(), k1 = await app.evalJs(KEPT), a1 = await onPage();
  ok('O1 her press turns it on: the switch reads on, themeCustom.nomad.menusOnPage is \'on\' in the saved record, <html data-nomad-on-page>', !!sw && c1 === 'true' && k1.record && k1.themeCustom && k1.value === 'on' && a1 === true, J({ sw, c1, k1, a1 }));
  await reset();

  // O2: the handles
  const front = await app.evalJs(GRIP('.wz-sliver-grip', '#wz-sliver-tab-text')), back = await app.evalJs(GRIP('.wz-tutor-grip', '#wz-tutor-tab-plan'));
  const wears = (g) => !!g && g.seen && g.gw === 20 && g.gh === 20 && g.his && !g.arrow;
  ok('O2 the page\'s two handles wear his glyphs, 20 px: Text left of her words, Plan right of them; no arrow', wears(front) && wears(back) && front.x < front.wordsLeft && back.x > back.wordsRight, J({ front, back }));

  // O3: the doors are scenery
  const doors1 = await app.evalJs(DOORS);
  const hl = highest(doors1, 'left');
  if (hl) await press(hl);
  const m3 = await app.evalJs(MENU('.wz-sliver-panel'));
  ok('O3 the points of light are scenery: a press on a door opens no menu; no door in the tab order or read out', !!hl && doors1.length > 0 && doors1.every((d) => d.tab === -1 && d.hidden === 'true') && (!m3 || m3.open !== 'true'), J({ hl, m3, doors: doors1.slice(0, 4) }));
  await reset();

  // O4: the glyphs open the menus beside the page
  let f4 = null, f4b = null, b4 = null;
  if (front) { await press(front); f4 = await app.evalJs(MENU('.wz-sliver-panel')); await reset(); f4b = await app.evalJs(MENU('.wz-sliver-panel')); }
  const back2 = await app.evalJs(GRIP('.wz-tutor-grip', '#wz-tutor-tab-plan'));
  if (back2) { await press(back2); b4 = await app.evalJs(MENU('.wz-tutor-panel')); await reset(); }
  ok('O4 the Text glyph opens the Front menu beside the page (not floating), Esc folds it; the Plan glyph opens the Back menu beside the page', !!f4 && f4.open === 'true' && f4.shown && !f4.floatF && !!f4b && f4b.open !== 'true' && !!b4 && b4.open === 'true' && b4.shown && !b4.floatB, J({ f4, f4b, b4 }));

  // O5: Ctrl+[
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: '[', code: 'BracketLeft', windowsVirtualKeyCode: 219, modifiers: 2 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: '[', code: 'BracketLeft', windowsVirtualKeyCode: 219, modifiers: 2 });
  await sleep(900);
  const f5 = await app.evalJs(MENU('.wz-sliver-panel'));
  ok('O5 Ctrl+[ opens the Front menu beside the page, not floating', !!f5 && f5.open === 'true' && !f5.floatF, J({ f5 }));
  await reset();

  // O6: off again
  await openPanel();
  const sw6 = await spot(SWITCH);
  if (sw6) await press(sw6);
  const c6 = await checked(), k6 = await app.evalJs(KEPT), a6 = await onPage();
  await reset();
  const front6 = await app.evalJs(GRIP('.wz-sliver-grip', '#wz-sliver-tab-text'));
  const doors6 = await app.evalJs(DOORS);
  const hl6 = highest(doors6, 'left');
  let f6 = null;
  if (hl6) { await press(hl6); f6 = await app.evalJs(MENU('.wz-sliver-panel')); await reset(); }
  ok('O6 her press again turns it off: nothing kept, the handles as they were, a door opens the Front menu floating from it', c6 === 'false' && k6.record && k6.value === '(none)' && a6 === false && !!front6 && front6.gw !== 20 && !!f6 && f6.open === 'true' && !!f6.floatF, J({ c6, k6, a6, front6, f6 }));

  // O7: a touch-only screen, nothing kept
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] });
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'her Page, touch only', timeout: 20000 });
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light')");
  await sleep(1500);
  const touch = await app.evalJs("matchMedia('(hover: none)').matches");
  const a7 = await onPage();
  const front7 = await app.evalJs(GRIP('.wz-sliver-grip', '#wz-sliver-tab-text'));
  await openPanel(tap);
  const c7 = await checked();
  const sw7 = await spot(SWITCH);
  if (sw7) await tap(sw7);
  const c7b = await checked(), k7 = await app.evalJs(KEPT), a7b = await onPage();
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
  ok('O7 a touch-only screen with nothing kept starts with it on (the switch, the glyphs); her tap turns it off and keeps that "off"', touch === true && a7 === true && wears(front7) && c7 === 'true' && c7b === 'false' && k7.record && k7.value === false && a7b === false, J({ touch, a7, front7, c7, c7b, k7, a7b }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2C-ON-PAGE VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2C-ON-PAGE VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
