// nomad-n2c-on-page.mjs - ROUND 2, D: Customize Nomad's two switches, both off by default (Nick, Dec 18, note D: "replace the Front/Back handles with glyphs that stay anchored to the page in the same
// spot as the User has been used to"; pictures 05a, 05b; Fable's add: a touch-only screen starts with "Menus on the Page" on). Nomad by day at 2560 x 1250, her Page; every press real (the pointer,
// keys and taps through CDP), read from what is on screen and from the saved record:
//   O0  premise: Nomad by day, her Page, doors on both sides; both switches shown, off, nothing kept
//   O1  her press turns "Menus on the Page" on: the switch reads on, themeCustom.nomad.menusOnPage is 'on' in the saved record, <html data-nomad-on-page>
//   O2  the page's two handles wear his glyphs, 20 px: the Front menu's Text left of her words, the Back menu's The Plan right of them; no arrow shown
//   O3  the points of light are scenery: a press on a door opens no menu, and no door is in the tab order or read out
//   O4  the Text glyph unfurls the Front menu down from itself (floating, starting within 40 px below the glyph, in the left margin), Esc folds it; The Plan glyph unfurls the Back menu down from itself
//   O5  Ctrl+[ unfurls the Front menu from the Text glyph, as her press does
//   O6  her press again turns it off: nothing kept, the page wears no handles (Fable, Dec 21, item 5; was: "the handles as they were"), and a door opens the Front menu floating from it
//   O8  her press turns "Menus Laid Out as in Arbor and Machina" on ('on' kept, <html data-nomad-laid-out>): a door opens the Front menu beside the page at the full height of the band, not floating;
//       the Font fold shows his glyph where Machina has its word (the word at 0, the glyph 20 px)
//   O9  both on (picture 05b): the Text glyph opens the Front menu beside the page, not floating; both off again keeps nothing for either
//   O7  on a touch-only screen (no hover anywhere, a coarse pointer) with nothing kept, "Menus on the Page" is on: the switch reads on, the handles wear the glyphs; her tap turns it off and keeps that "off"
// Run: node scripts/harness/nomad-n2c-on-page.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-on-page';
const EXPECTED = 10;
const W = 2560, H = 1250;
const SWITCH = "[data-tc-row='menusOnPage'] [role='switch']";
const LAID = "[data-tc-row='menusLaidOut'] [role='switch']";
// the saved record: the one prefs key, searched for themeCustom (so a wrong key reads as "no record", never as "nothing kept")
const KEPT = `(() => { const raw = localStorage.getItem('wrizo-reorg-prefs'); if (!raw) return { record: false };
  let rec; try { rec = JSON.parse(raw); } catch { return { record: false }; }
  let tc = null; const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 6) return; if (o.themeCustom && typeof o.themeCustom === 'object') tc = o.themeCustom; for (const v of Object.values(o)) walk(v, d + 1); }; walk(rec, 0);
  const n = tc && tc.nomad && typeof tc.nomad === 'object' ? tc.nomad : null;
  return { record: true, themeCustom: !!tc, value: n && 'menusOnPage' in n ? n.menusOnPage : '(none)', laid: n && 'menusLaidOut' in n ? n.menusLaidOut : '(none)' }; })()`;
// a handle: its box, its ::before (size, mask), whether its arrow shows; and the mask the stylesheet gives the menu's first tab
const GRIP = (sel, tab) => `(() => { const g = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!g) return null; const r = g.getBoundingClientRect(), b = getComputedStyle(g, '::before');
  const words = (document.querySelector('.forward-only-editor') || document.querySelector('.mode-page')).getBoundingClientRect();
  let want = null; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } for (const ru of rules) if (ru.selectorText && ru.selectorText.includes(${J(tab)}) && ru.selectorText.includes('::before')) want = ru.style.getPropertyValue('mask-image') || ru.style.getPropertyValue('-webkit-mask-image') || want; }
  const mask = b.webkitMaskImage || b.maskImage || '';
  return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), bottom: Math.round(r.bottom), w: Math.round(r.width), gw: parseFloat(b.width), gh: parseFloat(b.height), his: !!want && mask.replace(/\\s/g, '') === want.replace(/\\s/g, ''), arrow: [...g.children].some((c) => getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().width > 0), wordsLeft: Math.round(words.left), wordsRight: Math.round(words.right), seen: r.right > 0 && r.left < innerWidth }; })()`;
// a menu: open, shown, its box, the float marks, the page's band
const MENU = (sel) => `(() => { const p = document.querySelector(${J(sel)}); if (!p) return null; const s = getComputedStyle(p), r = p.getBoundingClientRect(), band = document.querySelector('.mode-page').getBoundingClientRect();
  const words = (document.querySelector('.forward-only-editor') || document.querySelector('.mode-page')).getBoundingClientRect();
  return { open: p.getAttribute('data-open'), shown: parseFloat(s.opacity) > 0.5 && s.visibility !== 'hidden', top: Math.round(r.top), left: Math.round(r.left), right: Math.round(r.right), h: Math.round(r.height), bandH: Math.round(band.height), wordsLeft: Math.round(words.left), wordsRight: Math.round(words.right), floatF: document.documentElement.getAttribute('data-nomad-front-at'), floatB: document.documentElement.getAttribute('data-nomad-back-at') }; })()`;
const DOORS = "[...document.querySelectorAll('.nomad-door')].map((d) => { const b = d.getBoundingClientRect(); return { side: d.getAttribute('data-side'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), w: Math.round(b.width), tab: d.tabIndex, hidden: d.getAttribute('aria-hidden') }; }).filter((d) => d.w > 0)";
// the Font fold's heading: its word's size and its glyph's
// mend G (picture 05b): laid out, the Font fold is his glyph on its own row (.nomad-part[data-part='font']); the part's heading folds into it. Read as O8's successor
const FONT_ROW = "(() => { const h = [...document.querySelectorAll(\".wz-sliver-panel .nomad-part[data-part='font']\")].find((e) => e.getBoundingClientRect().width > 0); if (!h) return null; const b = getComputedStyle(h, '::before'); return { word: (h.textContent || '').trim().length, glyph: parseFloat(b.width), mask: (b.maskImage || b.webkitMaskImage || 'none') !== 'none', text: (h.getAttribute('aria-label') || '').slice(0, 20) }; })()";
const FONT_FOLD = "(() => { const h = [...document.querySelectorAll('.wz-sliver-type > .wz-sliver-h')].find((e) => e.getBoundingClientRect().width > 0); if (!h) return null; const s = getComputedStyle(h), b = getComputedStyle(h, '::before'); return { word: parseFloat(s.fontSize), glyph: parseFloat(b.width), text: h.textContent.trim().slice(0, 20) }; })()";

await withHarness(async (app) => {
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(900); };
  const tap = async (p) => {
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }); await sleep(60);
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900); };
  const away = async () => { await app.mouseMove(Math.round(W / 2), 40); await sleep(300); };
  const reset = async () => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(600); };
  const spot = (sel) => app.evalJs(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getBoundingClientRect().width > 0); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const openRail = async () => { const sign = await spot('.nomad-here'); if (sign) await press({ x: sign.x - 4, y: sign.y }); await app.mouseMove(40, Math.round(H / 2)); await sleep(600); };
  const openPanel = async (how = press) => {
    if (!(await app.evalJs("!!document.querySelector('[data-tc-fold]')"))) { await openRail(); const th = await spot('.wz-reorg-rail .wz-strip-foot .wz-strip-item[data-category="theme"]'); if (th) await how(th); }
    await app.waitFor("!!document.querySelector('[data-tc-fold]')", { label: 'the Themes panel', timeout: 6000 }).catch(() => {});
    const fold = await app.evalJs("(() => { const f = document.querySelector('[data-tc-fold]'); return f && f.getAttribute('aria-expanded') !== 'true'; })()");
    if (fold) { const f = await spot('[data-tc-fold]'); if (f) await how(f); }
    await sleep(500); };
  const checked = (sel = SWITCH) => app.evalJs(`(() => { const s = document.querySelector(${J(sel)}); return s ? s.getAttribute('aria-checked') : null; })()`);
  const has = (a) => app.evalJs(`document.documentElement.hasAttribute(${J(a)})`);
  const onPage = () => has('data-nomad-on-page');
  const highest = (ds, side) => ds.filter((d) => d.side === side).sort((a, b) => a.y - b.y)[0];
  const flip = async (sel) => { await openPanel(); const s = await spot(sel); if (s) await press(s); return !!s; };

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
  const c0 = await checked(), l0 = await checked(LAID), k0 = await app.evalJs(KEPT), a0 = await onPage(), d0 = await has('data-nomad-laid-out');
  ok('O0 premise: Nomad by day, her Page, doors on both sides; both switches shown, off, nothing kept', worn[0] === 'nomad' && worn[1] === 'light' && doors0.some((d) => d.side === 'left') && doors0.some((d) => d.side === 'right') && c0 === 'false' && l0 === 'false' && (!k0.record || (k0.value === '(none)' && k0.laid === '(none)')) && a0 === false && d0 === false, J({ worn, doors: doors0.length, c0, l0, k0, a0, d0 }));

  // O1: her press
  const sw = await spot(SWITCH);
  if (sw) await press(sw);
  const c1 = await checked(), k1 = await app.evalJs(KEPT), a1 = await onPage();
  ok('O1 her press turns "Menus on the Page" on: the switch reads on, themeCustom.nomad.menusOnPage is \'on\' in the saved record, <html data-nomad-on-page>', !!sw && c1 === 'true' && k1.record && k1.themeCustom && k1.value === 'on' && a1 === true, J({ sw, c1, k1, a1 }));
  await reset();

  // O2: the handles
  const front = await app.evalJs(GRIP('.wz-sliver-grip', '#wz-sliver-tab-text')), back = await app.evalJs(GRIP('.wz-tutor-grip', '#wz-tutor-tab-plan'));
  const wears = (g) => !!g && g.seen && g.gw === 20 && g.gh === 20 && g.his && !g.arrow;
  ok('O2 the page\'s two handles wear his glyphs, 20 px: Text left of her words, The Plan right of them; no arrow', wears(front) && wears(back) && front.x < front.wordsLeft && back.x > back.wordsRight, J({ front, back }));

  // O3: the doors are scenery
  const doors1 = await app.evalJs(DOORS);
  const hl = highest(doors1, 'left');
  if (hl) await press(hl);
  const m3 = await app.evalJs(MENU('.wz-sliver-panel'));
  ok('O3 the points of light are scenery: a press on a door opens no menu; no door in the tab order or read out', !!hl && doors1.length > 0 && doors1.every((d) => d.tab === -1 && d.hidden === 'true') && (!m3 || m3.open !== 'true'), J({ hl, m3, doors: doors1.slice(0, 4) }));
  await reset();

  // O4: the glyphs unfurl their menus from themselves
  let f4 = null, f4b = null, b4 = null;
  // PARKED, NOT DELETED (mend H, Fable 11:46 am, item 4: 'The point and the menu touch'; the menu starts at the handle's glyph, not below the handle's whole box):
  //>const fromGlyph = (m, g, mark) => !!m && !!g && m.open === 'true' && m.shown && mark === 'high' && m.top >= g.bottom && m.top <= g.bottom + 40;
  const fromGlyph = (m, g, mark) => !!m && !!g && m.open === 'true' && m.shown && mark === 'high' && m.top >= g.y + (g.gh || 20) / 2 - 2 && m.top <= g.bottom + 40;
  if (front) { await press(front); f4 = await app.evalJs(MENU('.wz-sliver-panel')); await reset(); f4b = await app.evalJs(MENU('.wz-sliver-panel')); }
  const back2 = await app.evalJs(GRIP('.wz-tutor-grip', '#wz-tutor-tab-plan'));
  if (back2) { await press(back2); b4 = await app.evalJs(MENU('.wz-tutor-panel')); await reset(); }
  ok('O4 the Text glyph unfurls the Front menu down from itself, in the left margin; Esc folds it; The Plan glyph unfurls the Back menu down from itself', fromGlyph(f4, front, f4 && f4.floatF) && f4.right <= f4.wordsLeft && !!f4b && f4b.open !== 'true' && fromGlyph(b4, back2, b4 && b4.floatB) && b4.left >= b4.wordsRight, J({ f4, f4b, b4, front: front && front.bottom, back: back2 && back2.bottom }));

  // O5: Ctrl+[
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: '[', code: 'BracketLeft', windowsVirtualKeyCode: 219, modifiers: 2 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: '[', code: 'BracketLeft', windowsVirtualKeyCode: 219, modifiers: 2 });
  await sleep(900);
  const f5 = await app.evalJs(MENU('.wz-sliver-panel'));
  ok('O5 Ctrl+[ unfurls the Front menu from the Text glyph', fromGlyph(f5, front, f5 && f5.floatF), J({ f5 }));
  await reset();

  // O6: off again
  const sw6 = await flip(SWITCH);
  const c6 = await checked(), k6 = await app.evalJs(KEPT), a6 = await onPage();
  await reset();
  const front6 = await app.evalJs(GRIP('.wz-sliver-grip', '#wz-sliver-tab-text'));
  const doors6 = await app.evalJs(DOORS);
  const hl6 = highest(doors6, 'left');
  let f6 = null;
  if (hl6) { await press(hl6); f6 = await app.evalJs(MENU('.wz-sliver-panel')); await reset(); }
  // PARKED, NOT DELETED (Fable, Dec 21, 7:32 am, N2 item 5: "With both switches off, the page wears no handles. The two tabs belong only to 'Menus on the Page'"; nomad-n2-mend M6), verbatim:
  //> ok('O6 her press again turns it off: nothing kept, the handles as they were, a door opens the Front menu floating from it', sw6 && c6 === 'false' && k6.record && k6.value === '(none)' && a6 === false && !!front6 && front6.gw !== 20 && !!f6 && f6.open === 'true' && !!f6.floatF, J({ c6, k6, a6, front6, f6 }));
  ok('O6 her press again turns it off: nothing kept, the page wears no handles, a door opens the Front menu floating from it', sw6 && c6 === 'false' && k6.record && k6.value === '(none)' && a6 === false && front6 === null && !!f6 && f6.open === 'true' && !!f6.floatF, J({ c6, k6, a6, front6, f6 }));

  // O8: Menus Laid Out as in Arbor and Machina
  const sw8 = await flip(LAID);
  const l8 = await checked(LAID), k8 = await app.evalJs(KEPT), d8 = await has('data-nomad-laid-out');
  await reset();
  const doors8 = await app.evalJs(DOORS);
  const hl8 = highest(doors8, 'left');
  let f8 = null, fold8 = null, row8 = null;
  if (hl8) { await press(hl8); f8 = await app.evalJs(MENU('.wz-sliver-panel')); fold8 = await app.evalJs(FONT_FOLD); row8 = await app.evalJs(FONT_ROW); await reset(); }
  // PARKED, NOT DELETED (mend G, picture 05b: laid out, the Font part's heading folds into its fold row, which wears his glyph; the successor reads that row):
  //> ok('O8 "Menus Laid Out" on (\'on\' kept): a door opens the Front menu beside the page at the band\'s full height, not floating; the Font fold wears his glyph where Machina has its word', sw8 && l8 === 'true' && k8.laid === 'on' && d8 === true && !!f8 && f8.open === 'true' && f8.shown && !f8.floatF && f8.h >= f8.bandH * 0.85 && f8.right <= f8.wordsLeft + 2 && !!fold8 && fold8.word === 0 && fold8.glyph === 20 && fold8.text.length > 0, J({ l8, k8, d8, f8, fold8 }));
  ok('O8 "Menus Laid Out" on (\'on\' kept): a door opens the Front menu beside the page at the band\'s full height, not floating; the Font fold wears his glyph where Machina has its word', sw8 && l8 === 'true' && k8.laid === 'on' && d8 === true && !!f8 && f8.open === 'true' && f8.shown && !f8.floatF && f8.h >= f8.bandH * 0.85 && f8.right <= f8.wordsLeft + 2 && !!row8 && row8.word === 0 && row8.glyph === 20 && row8.mask && row8.text.length > 0, J({ l8, k8, d8, f8, row8, fold8 }));

  // O9: both on (05b), then both off
  await flip(SWITCH);
  await reset();
  const front9 = await app.evalJs(GRIP('.wz-sliver-grip', '#wz-sliver-tab-text'));
  let f9 = null;
  if (front9) { await press(front9); f9 = await app.evalJs(MENU('.wz-sliver-panel')); await reset(); }
  await flip(SWITCH); await flip(LAID);
  const k9 = await app.evalJs(KEPT), a9 = await onPage(), d9 = await has('data-nomad-laid-out');
  await reset();
  ok('O9 both on: the Text glyph opens the Front menu beside the page, not floating; both off keeps nothing for either', wears(front9) && !!f9 && f9.open === 'true' && !f9.floatF && f9.h >= f9.bandH * 0.85 && k9.value === '(none)' && k9.laid === '(none)' && a9 === false && d9 === false, J({ front9, f9, k9, a9, d9 }));

  // O7: a touch-only screen, nothing kept
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }, { name: 'any-hover', value: 'none' }, { name: 'any-pointer', value: 'coarse' }] });
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'her Page, touch only', timeout: 20000 });
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light')");
  await sleep(1500);
  const touch = await app.evalJs("matchMedia('(any-hover: none) and (any-pointer: coarse)').matches");
  const a7 = await onPage();
  const front7 = await app.evalJs(GRIP('.wz-sliver-grip', '#wz-sliver-tab-text'));
  await openPanel(tap);
  const c7 = await checked();
  const sw7 = await spot(SWITCH);
  if (sw7) await tap(sw7);
  const c7b = await checked(), k7 = await app.evalJs(KEPT), a7b = await onPage();
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
  ok('O7 a touch-only screen with nothing kept starts with "Menus on the Page" on (the switch, the glyphs); her tap turns it off and keeps that "off"', touch === true && a7 === true && wears(front7) && c7 === 'true' && c7b === 'false' && k7.record && k7.value === false && a7b === false, J({ touch, a7, front7, c7, c7b, k7, a7b }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2C-ON-PAGE VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2C-ON-PAGE VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
