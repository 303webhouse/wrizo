// nomad-n2-laidout.mjs - N2's MENDS, PART G (picture 05b, the Wrizors' note: "With both switches on, the Front menu opens beside the page from the glyph on the page's edge, and stands the full
// height of its margin as in Arbor and Machina. Its folds are listed top to bottom in the same order as Machina's Text tab, each fold's glyph standing where Machina has its word (Font is open).
// Folds with no glyph of Nick's stay words: Paragraph, Page Setup, Section Settings"; Fable, Dec 21, 7:32 am: the frames for the re-name are 04a, 04b, 05a and 05b). The laid-out menu wears
// Nomad's own body, as the floating one does (nomad-n2-insides), with its parts as folds down the menu. Nomad by day at 2560 x 1250, a drafted Page, both switches turned on by her presses:
//   L0  premise: Nomad by day, her Page; her presses turn both switches on (<html data-nomad-on-page> and <html data-nomad-laid-out>)
//   L1  the Text glyph on the page's edge opens the Front menu laid out: not floating, standing the band's full height (85% or more), clear of her words
//   L2  its tabs are his glyphs in 44 circles, the one she is on ringed orange; a close stands at the tab row's right, 44 across
//   L3  the folds stand top to bottom in one column: two or more fold rows, each 44 high, wearing his glyph, as wide as the menu's body (80% or more), each lower than the last
//   L4  Font is open: its fold row ringed orange; the Font part stands directly under its row and above the next fold row, four or more faces shown; the other parts are folded away
//   L5  pressing the Format fold opens Format under its row and folds Font away; pressing the Font fold brings Font back
//   L6  one column, not Machina's two: every part shown stands at the same left (4 px either way)
//   L7  rows 44 high with the table's words: Paragraph and the fold rows 44 high, words 15.5 px; the font list shows about four faces and scrolls inside itself (180 px or less)
// Run: node scripts/harness/nomad-n2-laidout.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-laidout';
const EXPECTED = 8;
const W = 2560, H = 1250;
const SWITCH = "[data-tc-row='menusOnPage'] [role='switch']";
const LAID = "[data-tc-row='menusLaidOut'] [role='switch']";
const ACT = "(() => { const t = document.createElement('i'); t.style.color = 'var(--nomad-act)'; document.body.appendChild(t); const c = getComputedStyle(t).color; t.remove(); return c; })()";
const SEEN = `const seen = (e) => { if (!e) return null; const b = e.getBoundingClientRect(), s = getComputedStyle(e), m = getComputedStyle(e, '::before');
  const shown = b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0.05 && !e.closest('[hidden]:not(.wz-type-list-inline)');
  return { shown, x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), b: Math.round(b.bottom), r: parseFloat(s.borderTopLeftRadius) || 0,
    glyph: (m.maskImage || m.webkitMaskImage || 'none') !== 'none', gw: parseFloat(m.width) || 0, color: s.color, bg: s.backgroundImage, ring: (() => { const a = getComputedStyle(e, '::after'); return a.content !== 'none' && a.display !== 'none' && Number(a.opacity) >= 0.9 && /radial-gradient/.test(a.webkitMaskImage || a.maskImage || '') ? parseFloat(a.width) || 0 : 0; })(), fs: parseFloat(s.fontSize), part: e.getAttribute('data-part'),
    text: (e.textContent || '').trim().slice(0, 30), pressed: e.getAttribute('aria-pressed') || e.getAttribute('aria-selected') }; };`;
const MENU = `(() => { ${SEEN} const p = document.querySelector('.wz-sliver-panel'); if (!p) return null; const b = p.getBoundingClientRect();
  const q = (s) => [...p.querySelectorAll(s)].map(seen).filter((x) => x && x.shown);
  const body = p.querySelector('.wz-sliver-body'); const bb = body ? body.getBoundingClientRect() : null;
  const band = document.querySelector('.mode-page')?.getBoundingClientRect(); const words = document.querySelector('.forward-only-editor')?.getBoundingClientRect();
  const list = p.querySelector('.wz-type-list-inline'); const lb = list ? list.getBoundingClientRect() : null;
  return { open: p.getAttribute('data-open'), floating: document.documentElement.hasAttribute('data-nomad-front-at'), w: Math.round(b.width), left: Math.round(b.left), right: Math.round(b.right), h: Math.round(b.height),
    bandH: band ? Math.round(band.height) : 0, wordsLeft: words ? Math.round(words.left) : 0, bodyW: bb ? Math.round(bb.width) : 0,
    tabs: q('.wz-drawer-tab'), close: q('.nomad-menu-close'), folds: q('.nomad-part'), font: q('.wz-sliver-body > .wz-sliver-type'), format: q('.wz-sliver-body > [data-v2-format]'), formatLine: q('.wz-sliver-body > [data-v2-format] .reorg-v2-line'),
    kind: q('.wz-sliver-body > .wz-sliver-page-kind'), presets: q('.wz-sliver-body > .wz-sliver-templates'), face: q('.reorg-v2-fontbox > .wz-type-face'), faces: q('.wz-type-row'), rows: q('.reorg-text-fold-btn'), para: q('.reorg-v2-style-btn'),
    list: lb && lb.height > 0 ? { h: Math.round(lb.height), scroll: list.scrollHeight > list.clientHeight + 1 } : null }; })()`;
const circle = (x) => !!x && x.w >= 43 && x.w <= 46 && Math.abs(x.w - x.h) <= 1 && x.r >= x.w / 2 - 1;
const near = (a, b, d) => Math.abs(a - b) <= d;
const ringed = (x, act) => !!x && x.color === act && /radial-gradient/.test(x.bg || '');
const ringedTab = (x, act) => !!x && x.color === act && (/radial-gradient/.test(x.bg || '') || x.ring >= 40); // (N2 last list, Fable, Dec 22, 7:05 am, item 1: "One ring." The chosen tab's ring is its own circle (the ::after, 44 in a floating menu), not a drawn second one)

await withHarness(async (app) => {
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(900); };
  const away = async () => { await app.mouseMove(Math.round(W / 2), 40); await sleep(300); };
  const reset = async () => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(600); };
  const spot = (sel, i = 0) => app.evalJs(`(() => { const e = [...document.querySelectorAll(${J(sel)})].filter((x) => x.getBoundingClientRect().width > 0)[${i}]; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const openRail = async () => { const sign = await spot('.nomad-here'); if (sign) await press({ x: sign.x - 4, y: sign.y }); await app.mouseMove(40, Math.round(H / 2)); await sleep(600); };
  const openPanel = async () => {
    if (!(await app.evalJs("!!document.querySelector('[data-tc-fold]')"))) { await openRail(); const th = await spot('.wz-reorg-rail .wz-strip-foot .wz-strip-item[data-category="theme"]'); if (th) await press(th); }
    await app.waitFor("!!document.querySelector('[data-tc-fold]')", { label: 'the Themes panel', timeout: 6000 }).catch(() => {});
    const fold = await app.evalJs("(() => { const f = document.querySelector('[data-tc-fold]'); return f && f.getAttribute('aria-expanded') !== 'true'; })()");
    if (fold) { const f = await spot('[data-tc-fold]'); if (f) await press(f); }
    await sleep(500); };
  const checked = (sel) => app.evalJs(`(() => { const s = document.querySelector(${J(sel)}); return s ? s.getAttribute('aria-checked') : null; })()`);
  const has = (a) => app.evalJs(`document.documentElement.hasAttribute(${J(a)})`);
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
  const s1 = await flip(SWITCH);
  const s2 = await flip(LAID);
  const both = [await checked(SWITCH), await checked(LAID), await has('data-nomad-on-page'), await has('data-nomad-laid-out')];
  await reset();
  ok('L0 premise: Nomad by day, her Page; her presses turn both switches on', worn[0] === 'nomad' && worn[1] === 'light' && s1 && s2 && both[0] === 'true' && both[1] === 'true' && both[2] && both[3], J({ worn, both }));

  const act = await app.evalJs(ACT);
  const grip = await spot('.wz-sliver-grip');
  if (grip) await press(grip);
  await away();
  const m = await app.evalJs(MENU);
  ok('L1 the Text glyph on the page\'s edge opens the Front menu laid out: not floating, the band\'s full height, clear of her words', !!grip && !!m && m.open === 'true' && !m.floating && m.h >= m.bandH * 0.85 && m.right <= m.wordsLeft + 2, J({ grip, menu: m && { open: m.open, floating: m.floating, h: m.h, bandH: m.bandH, right: m.right, wordsLeft: m.wordsLeft } }));
  const on = m ? m.tabs.filter((x) => x.pressed === 'true') : [];
  const tabRight = m && m.tabs.length ? Math.max(...m.tabs.map((x) => x.x + x.w)) : 0;
  // PARKED, NOT DELETED (N2 last list, Fable, Dec 22, 7:05 am, item 1: "One ring." The chosen tab's ring is its own circle (the ::after, 44 in a floating menu), not a drawn second one), verbatim:
  //>ok('L2 its tabs are his glyphs in 44 circles, the one she is on ringed orange; a close at the tab row\'s right', !!m && m.tabs.length >= 2 && m.tabs.every(circle) && on.length === 1 && ringed(on[0], act)
  ok('L2 its tabs are his glyphs in 44 circles, the one she is on ringed orange; a close at the tab row\'s right', !!m && m.tabs.length >= 2 && m.tabs.every(circle) && on.length === 1 && ringedTab(on[0], act)
    && m.close.length === 1 && m.close[0].w >= 44 && m.close[0].x > tabRight && m.close[0].x + m.close[0].w <= m.right && Math.abs(m.close[0].y - m.tabs[0].y) <= 8, J({ act, tabs: m && m.tabs, close: m && m.close }));
  const folds = m ? m.folds : [];
  const descending = folds.every((f, i) => i === 0 || f.y > folds[i - 1].y);
  ok('L3 the folds stand top to bottom in one column: two or more rows, 44 high, his glyph, the body\'s width', folds.length >= 2 && folds.every((f) => near(f.h, 44, 1) && f.glyph && near(f.gw, 20, 0.5) && f.w >= m.bodyW * 0.8) && descending && folds.every((f) => near(f.x, folds[0].x, 2)), J({ folds, bodyW: m && m.bodyW }));
  const ff = folds.find((f) => f.part === 'font'), next = folds.find((f) => f.part !== 'font' && ff && f.y > ff.y);
  const font = m && m.font[0];
  // PARKED, NOT DELETED (mend H: while the Format part is folded it shows only its Paragraph row, picture 04a; Format shown is read from its own line):
  //>ok('L4 Font is open: its row ringed orange, the Font part directly under its row and above the next row, four or more faces; the other parts folded away', !!ff && ringed(ff, act) && ff.pressed === 'true' && !!font && font.y >= ff.b - 1 && font.y <= ff.b + 16 && (!next || font.b <= next.y + 1)
  //>  && m.faces.length >= 4 && m.format.length === 0 && m.kind.length === 0 && m.presets.length === 0, J({ ff, font, next, faces: m && m.faces.length, format: m && m.format.length, kind: m && m.kind.length, presets: m && m.presets.length }));
  // PARKED, NOT DELETED (the Nomad five, Fable, Dec 23, 2:40 pm, item 3: "one row with the face in force, its two small marks and the size. The list opens under it on a press, whole, in the menu's own scroll, with no bar of its own"). As it stood, verbatim:
  //>ok('L4 Font is open: its row ringed orange, the Font part directly under its row and above the next row, four or more faces; the other parts folded away', !!ff && ringed(ff, act) && ff.pressed === 'true' && !!font && font.y >= ff.b - 1 && font.y <= ff.b + 16 && (!next || font.b <= next.y + 1)
  //>&& m.faces.length >= 4 && m.formatLine.length === 0 && m.kind.length === 0 && m.presets.length === 0, J({ ff, font, next, faces: m && m.faces.length, format: m && m.format.length, kind: m && m.kind.length, presets: m && m.presets.length }));
  ok('L4 Font is open: its row ringed orange, the Font part directly under its row and above the next row, the face she has in it and no list open; the other parts folded away', !!ff && ringed(ff, act) && ff.pressed === 'true' && !!font && font.y >= ff.b - 1 && font.y <= ff.b + 16 && (!next || font.b <= next.y + 1)
    && m.face.length === 1 && m.faces.length === 0 && m.formatLine.length === 0 && m.kind.length === 0 && m.presets.length === 0, J({ ff, font, next, face: m && m.face, faces: m && m.faces.length, format: m && m.format.length, kind: m && m.kind.length, presets: m && m.presets.length }));

  const fmt = await spot(".wz-sliver-panel .nomad-part[data-part='format']");
  if (fmt) await press(fmt);
  const m2 = await app.evalJs(MENU);
  const fr = m2 && m2.folds.find((f) => f.part === 'format'), fm = m2 && m2.format[0];
  const fnt = await spot(".wz-sliver-panel .nomad-part[data-part='font']");
  if (fnt) await press(fnt);
  const m3 = await app.evalJs(MENU);
  // PARKED, NOT DELETED (mend H: while the Format part is folded it shows only its Paragraph row, picture 04a; Format shown is read from its own line):
  //>ok('L5 pressing the Format fold opens Format under its row and folds Font away; pressing the Font fold brings Font back', !!fr && fr.pressed === 'true' && !!fm && fm.y >= fr.b - 1 && fm.y <= fr.b + 16 && m2.font.length === 0
  //>  && !!m3 && m3.font.length === 1 && m3.format.length === 0, J({ fr, fm, font2: m2 && m2.font.length, font3: m3 && m3.font.length, format3: m3 && m3.format.length }));
  ok('L5 pressing the Format fold opens Format under its row and folds Font away; pressing the Font fold brings Font back', !!fr && fr.pressed === 'true' && !!fm && fm.y >= fr.b - 1 && fm.y <= fr.b + 16 && m2.font.length === 0
    && !!m3 && m3.font.length === 1 && m3.formatLine.length === 0, J({ fr, fm, font2: m2 && m2.font.length, font3: m3 && m3.font.length, format3: m3 && m3.format.length }));

  const parts = m3 ? [...m3.font, ...m3.folds, ...m3.rows] : [];
  ok('L6 one column, not two: every part shown stands at the same left', parts.length >= 3 && parts.every((x) => near(x.x, parts[0].x, 4)), J({ lefts: parts.map((x) => x.x) }));

  const rows = m3 ? [...m3.rows, ...m3.folds] : [];
  const para = m2 ? m2.para : [];
  // PARKED, NOT DELETED (the Nomad five, Fable, Dec 23, 2:40 pm, item 3: "one row with the face in force, its two small marks and the size. The list opens under it on a press, whole, in the menu's own scroll, with no bar of its own"). As it stood, verbatim:
  //>ok('L7 rows 44 high with the table\'s words; the font list shows about four faces and scrolls inside itself', rows.length >= 2 && rows.every((x) => x.h >= 44) && m3.rows.every((x) => near(x.fs, 15.5, 0.5)) && para.length >= 1 && para.every((x) => x.h >= 44 && near(x.fs, 15.5, 0.5))
  //>&& !!m3.list && m3.list.h <= 180 && m3.list.scroll, J({ rows, para, list: m3 && m3.list }));
  const fc = await spot('.reorg-v2-fontbox > .wz-type-face');
  if (fc) await press(fc);
  const m4 = await app.evalJs(MENU);
  ok('L7 rows 44 high with the table\'s words; a press on the face opens the list whole, with no scroll of its own', rows.length >= 2 && rows.every((x) => x.h >= 44) && m3.rows.every((x) => near(x.fs, 15.5, 0.5)) && para.length >= 1 && para.every((x) => x.h >= 44 && near(x.fs, 15.5, 0.5))
    && m3.faces.length === 0 && !!m4 && !!m4.list && !m4.list.scroll && m4.faces.length >= 5, J({ rows, para, atRest: m3 && m3.faces.length, list: m4 && m4.list, faces: m4 && m4.faces.length }));
  await reset();
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2-LAIDOUT VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2-LAIDOUT VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
