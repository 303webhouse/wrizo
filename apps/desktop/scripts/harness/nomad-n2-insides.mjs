// nomad-n2-insides.mjs - N2's MENDS, PART B (Fable, Dec 21, 7:32 am, N2 item 3: "The insides are still Machina's. 04a draws Nomad's own: his glyphs as tabs in circles, with a close; a second
// row of glyphs for the tab's parts; rows 44 high, with words at the table's Nomad sizes; the font list as a list; Paragraph, Page Settings and Section Settings as rows"; and (b): "a word she can press
// gets a capsule its own width, never a glyph's ring"; the size table's Nomad column: menu 380 at 2560 and 286 at 1366, row words 15.5 and 13, rows 44). Nomad by day at 2560 x 1250, a drafted Page;
// every press real, read from what is on screen:
//   I0  premise: Nomad by day, a drafted Page, doors on both sides
//   I1  the Front menu (from the left side's highest door): its tabs are his glyphs in 44 circles, the one she is on ringed in orange; a close stands in the tab row's right, 44 across
//   I2  a second row of his glyphs, one for each part of the tab (two or more, 44 circles, each wearing a glyph); the part shown is ringed in orange
//   I3  pressing the parts row's second glyph shows that part and hides the first; pressing the first brings it back
//   I4  the font list is a list without a press: four or more faces shown, each row 44 high, the face she wears marked with an orange dot; no button to open it
//   I5  rows 44 high with the table's words: every fold row shown (Page Settings and the rest) and the Paragraph row 44 high or more, their words 15.5 px (half a px either way); small labels in capitals
//   I6  the menu is the table's width at 2560: 380 (2 px either way)
//   I7  the close folds the menu away, and the point she pressed goes out
//   I8  the Back menu (from the right side's lowest door): Plan and Feedback are 44 circles; Notes, a word, is a capsule its own width (44 high, wider than high, rounded to its height, its word shown)
//   I9  1366 x 768: the Front menu is the table's 286 wide (2 px either way), or, where the sheet stands nearer the edge than the table's (the size table's page is 745 wide at 1366), as wide as the margin
//       allows short of the sheet (240 or more, its right edge within 14 px of the sheet, never over it); its rows' words are 13 px. Its numbers and the sheet's are printed (Fable, item 1: 'tell Fable in numbers')
//   I10 (Fable, Dec 22, 9:25 am: "Three lines of CSS against 04a", 1: "The capsules wear Arial ... font:inherit, at the size 'Find' has"): every scope and icon capsule shown in the Front menu wears Find's face at Find's size
//   I11 (2: "The × stands 4 px under the tabs' line"): the close's centre on the tabs' line (half a px), in the Front menu and the Back
//   I12 (3: "a hairline on three sides and none on the side toward the page. 04a has none, only its soft shadow"): no line on any side of either menu's edge
// Run: node scripts/harness/nomad-n2-insides.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-insides';
// PARKED, NOT DELETED (I10-I12 added, Fable, Dec 22, 9:25 am: "Three lines of CSS against 04a"): const EXPECTED = 10;
const EXPECTED = 13;
const W = 2560, H = 1250;
const DOORS = "[...document.querySelectorAll('.nomad-door')].map((d) => { const b = d.getBoundingClientRect(); return { side: d.getAttribute('data-side'), id: d.getAttribute('data-door'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), w: Math.round(b.width) }; }).filter((d) => d.w > 0)";
const ACT = "(() => { const t = document.createElement('i'); t.style.color = 'var(--nomad-act)'; document.body.appendChild(t); const c = getComputedStyle(t).color; t.remove(); return c; })()";
// what is drawn: box, shown, border colour and radius, the glyph's mask, the font size and case
const SEEN = `const seen = (e) => { if (!e) return null; const b = e.getBoundingClientRect(), s = getComputedStyle(e), m = getComputedStyle(e, '::before');
  const shown = b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.05 && !e.closest('[hidden]:not(.wz-type-list-inline)');
  return { shown, x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), r: parseFloat(s.borderTopLeftRadius) || 0, border: s.borderTopColor, bw: parseFloat(s.borderTopWidth) || 0,
    glyph: (m.maskImage || m.webkitMaskImage || 'none') !== 'none', color: s.color, bg: s.backgroundImage, ring: (() => { const a = getComputedStyle(e, '::after'); return a.content !== 'none' && a.display !== 'none' && Number(a.opacity) >= 0.9 && /radial-gradient/.test(a.webkitMaskImage || a.maskImage || '') ? parseFloat(a.width) || 0 : 0; })(), fs: parseFloat(s.fontSize), up: s.textTransform, text: (e.textContent || '').trim().slice(0, 30), pressed: e.getAttribute('aria-pressed') || e.getAttribute('aria-selected') }; };`;
const MENU = (sel) => `(() => { ${SEEN} const p = document.querySelector(${J(sel)}); if (!p) return null; const b = p.getBoundingClientRect();
  const q = (s) => [...p.querySelectorAll(s)].map(seen).filter((x) => x && x.shown);
  const sh = document.querySelector('.mode-page')?.getBoundingClientRect();
  return { open: p.getAttribute('data-open'), w: Math.round(b.width), left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), sheet: sh ? [Math.round(sh.left), Math.round(sh.right)] : null,
    tabs: q('.wz-drawer-tab'), close: q('.nomad-menu-close'), parts: q('.nomad-part'), font: q('.wz-sliver-type'), format: q('[data-v2-format]'), formatLine: q('[data-v2-format] .reorg-v2-line'),
    faces: q('.wz-type-row'), face: q('.reorg-v2-fontbox > .wz-type-face, .wz-type > .wz-type-face'), folds: q('.reorg-text-fold-btn'), para: q('.reorg-v2-style-btn'), labels: q('.wz-sliver-h:not(.reorg-text-fold-word)'),
    dot: (() => { const c = p.querySelector(".wz-type-row[data-current='true']"); if (!c) return null; const a = getComputedStyle(c, '::after'); return { content: a.content, bg: a.backgroundColor, w: parseFloat(a.width) }; })(),
    notes: seen(p.querySelector('#wz-tutor-tab-links')) }; })()`;
const FRONT = '.wz-sliver-panel';
// the menu's edge, the close against the tabs' line, and the capsules' face against Find's (the word shown is each capsule's ::before)
const LOOK = (sel) => `(() => { const p = document.querySelector('${sel}'); if (!p) return null; const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const slide = p.querySelector(':scope > .wz-drawer-slide'); const ss = slide && getComputedStyle(slide);
  const c = p.querySelector('.nomad-menu-close'); const cr = c && vis(c) ? c.getBoundingClientRect() : null;
  const tabs = [...p.querySelectorAll('.wz-drawer-tab')].filter(vis).map((x) => { const r = x.getBoundingClientRect(); return Math.round((r.top + r.height / 2) * 10) / 10; });
  const f = (e) => { const s = getComputedStyle(e), b = getComputedStyle(e, '::before'); return { cls: e.className.toString().split(' ')[0], said: e.getAttribute('aria-label'), family: s.fontFamily, size: s.fontSize, bFamily: b.fontFamily, bSize: b.fontSize }; };
  return { edge: ss ? [ss.borderTopWidth, ss.borderRightWidth, ss.borderBottomWidth, ss.borderLeftWidth].map((v) => parseFloat(v) || 0) : null, close: cr ? Math.round((cr.top + cr.height / 2) * 10) / 10 : null, tabs,
    caps: [...p.querySelectorAll('.reorg-v2-scope, .reorg-v2-icon')].filter(vis).map(f), find: [...p.querySelectorAll('.wz-front-find')].filter(vis).map(f)[0] || null }; })()`;
const BACK = '.wz-tutor-panel';
const LIT = "[...document.querySelectorAll('.nomad-door[data-lit]')].map((d) => d.getAttribute('data-door'))";
const circle = (x) => !!x && x.w >= 43 && x.w <= 46 && Math.abs(x.w - x.h) <= 1 && x.r >= x.w / 2 - 1;
const near = (a, b, d) => Math.abs(a - b) <= d;
// ringed in orange: the act colour, wearing a drawn ring (Nomad draws no borders; nomad-s1 S2)
const ringed = (x, act) => !!x && x.color === act && /radial-gradient/.test(x.bg || '');
const ringedTab = (x, act) => !!x && x.color === act && (/radial-gradient/.test(x.bg || '') || x.ring >= 40); // (N2 last list, Fable, Dec 22, 7:05 am, item 1: "One ring." The chosen tab's ring is its own circle (the ::after, 44 in a floating menu), not a drawn second one)

await withHarness(async (app) => {
  const click = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(1100); };
  const press = async (sel, i = 0) => { const b = await app.evalJs(`(() => { const e = [...document.querySelectorAll(${J(sel)})].filter((x) => x.getBoundingClientRect().width > 0)[${i}]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (b) await click(b); return b; };
  const away = async (w = W) => { await app.mouseMove(Math.round(w / 2), 40); await sleep(300); };
  const reset = async (w = W) => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(w); await sleep(700); };
  const by = (ds, side, low) => ds.filter((d) => d.side === side).sort((a, b) => low ? b.y - a.y : a.y - b.y)[0];

  await app.emulateDpr(1, W, H);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-mode-page-${PAGE}', 'drafting')`);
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
  await app.evalJs('document.activeElement && document.activeElement.blur()');
  await away();

  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
  const doors0 = await app.evalJs(DOORS);
  const act = await app.evalJs(ACT);
  ok('I0 premise: Nomad by day, a drafted Page, doors on both sides', worn[0] === 'nomad' && worn[1] === 'light' && !!by(doors0, 'left') && !!by(doors0, 'right'), J({ worn, doors0 }));

  const hl = by(doors0, 'left');
  if (hl) await click(hl);
  const m = await app.evalJs(MENU(FRONT));
  const lf = await app.evalJs(LOOK(FRONT));
  const on = m ? m.tabs.filter((x) => x.pressed === 'true') : [];
  const tabRight = m && m.tabs.length ? Math.max(...m.tabs.map((x) => x.x + x.w)) : 0;
  // PARKED, NOT DELETED (N2 last list, Fable, Dec 22, 7:05 am, item 1: "One ring." The chosen tab's ring is its own circle (the ::after, 44 in a floating menu), not a drawn second one), verbatim:
  //>ok('I1 the Front menu\'s tabs are his glyphs in 44 circles, the one she is on ringed orange; a close stands at the tab row\'s right', !!m && m.open === 'true' && m.tabs.length >= 2 && m.tabs.every(circle) && on.length === 1 && ringed(on[0], act)
  ok('I1 the Front menu\'s tabs are his glyphs in 44 circles, the one she is on ringed orange; a close stands at the tab row\'s right', !!m && m.open === 'true' && m.tabs.length >= 2 && m.tabs.every(circle) && on.length === 1 && ringedTab(on[0], act)
    && m.close.length === 1 && m.close[0].w >= 44 && m.close[0].x > tabRight && m.close[0].x + m.close[0].w <= m.right && Math.abs(m.close[0].y - m.tabs[0].y) <= 8, J({ act, tabs: m && m.tabs, close: m && m.close, menu: m && [m.left, m.right] }));
  const partOn = m ? m.parts.filter((x) => x.pressed === 'true') : [];
  ok('I2 a second row of his glyphs, one for each part (two or more 44 circles, each wearing a glyph); the part shown ringed orange', !!m && m.parts.length >= 2 && m.parts.every((x) => circle(x) && x.glyph) && partOn.length === 1 && ringed(partOn[0], act), J({ parts: m && m.parts }));
  await press('.nomad-part', 1);
  const m2 = await app.evalJs(MENU(FRONT));
  const lf2 = await app.evalJs(LOOK(FRONT));
  await press('.nomad-part', 0);
  const m3 = await app.evalJs(MENU(FRONT));
  // PARKED, NOT DELETED (mend H: while the Format part is folded it shows only its Paragraph row, picture 04a; Format shown is read from its own line):
  //>ok('I3 pressing the second glyph shows that part (Format) and hides the first (Font); pressing the first brings it back', !!m2 && m2.format.length === 1 && m2.font.length === 0 && !!m3 && m3.font.length === 1 && m3.format.length === 0, J({ second: m2 && { font: m2.font.length, format: m2.format.length }, first: m3 && { font: m3.font.length, format: m3.format.length } }));
  ok('I3 pressing the second glyph shows that part (Format) and hides the first (Font); pressing the first brings it back', !!m2 && m2.formatLine.length === 1 && m2.font.length === 0 && !!m3 && m3.font.length === 1 && m3.formatLine.length === 0, J({ second: m2 && { font: m2.font.length, format: m2.format.length }, first: m3 && { font: m3.font.length, format: m3.format.length } }));
  // PARKED, NOT DELETED (mend I, Fable Dec 21 3:48 pm item 2: faces 36 at 2560 and 32 at 1366; the fold rows stay 44):
  //>ok('I4 the font list is a list without a press: four or more faces, each 44 high, the one she wears marked with an orange dot; no button to open it', !!m3 && m3.faces.length >= 4 && m3.faces.every((x) => x.h >= 44) && !!m3.dot && m3.dot.bg === act && m3.dot.w >= 4 && m3.face.length === 0, J({ faces: m3 && m3.faces.slice(0, 6), dot: m3 && m3.dot, face: m3 && m3.face }));
  // PARKED, NOT DELETED (the Nomad five, Fable, Dec 23, 2:40 pm, item 3: "one row with the face in force, its two small marks and the size. The list opens under it on a press, whole, in the menu's own scroll, with no bar of its own"). As it stood, verbatim:
  //>ok('I4 the font list is a list without a press: four or more faces, each 36 high at 2560, the one she wears marked with an orange dot; no button to open it', !!m3 && m3.faces.length >= 4 && m3.faces.every((x) => Math.abs(x.h - 36) <= 1) && !!m3.dot && m3.dot.bg === act && m3.dot.w >= 4 && m3.face.length === 0, J({ faces: m3 && m3.faces.slice(0, 6), dot: m3 && m3.dot, face: m3 && m3.face }));
  await press('.reorg-v2-fontbox > .wz-type-face');
  const m4 = await app.evalJs(MENU(FRONT));
  ok('I4 the face she has is one capsule and no list stands open; a press on it opens the list: four or more faces, each 36 high at 2560, the one she wears marked with an orange dot', !!m3 && m3.face.length === 1 && m3.face[0].text.length > 1 && m3.faces.length === 0 && !!m4 && m4.open === 'true' && m4.faces.length >= 4 && m4.faces.every((x) => Math.abs(x.h - 36) <= 1) && !!m4.dot && m4.dot.bg === act && m4.dot.w >= 4, J({ face: m3 && m3.face, atRest: m3 && m3.faces.length, faces: m4 && m4.faces.slice(0, 6), dot: m4 && m4.dot }));
  const rows = [...(m3 ? m3.folds : []), ...(m2 ? m2.para : [])];
  ok('I5 rows 44 high with the table\'s words: every fold row and the Paragraph row 44 high, words 15.5 px; small labels in capitals', !!m2 && m2.para.length >= 1 && !!m3 && m3.folds.length >= 1 && rows.every((x) => x.h >= 44 && near(x.fs, 15.5, 0.5)) && m3.labels.length >= 1 && m3.labels.every((x) => x.up === 'uppercase' && near(x.fs, 12.5, 0.5)), J({ rows, labels: m3 && m3.labels }));
  ok('I6 the menu is the table\'s width at 2560: 380', !!m && near(m.w, 380, 2), J({ w: m && m.w }));
  await press('.wz-sliver-panel .nomad-menu-close');
  await sleep(500);
  const after = await app.evalJs(`[document.querySelector('.wz-sliver-panel')?.getAttribute('data-open'), ${LIT}]`);
  ok('I7 the close folds the menu away, and the point she pressed goes out', after[0] !== 'true' && after[1].length === 0, J({ after }));
  await reset();

  const lr = by(doors0, 'right', true);
  if (lr) await click(lr);
  const b = await app.evalJs(MENU(BACK));
  const lb = await app.evalJs(LOOK(BACK));
  await reset();
  const rounds = b ? b.tabs.filter((x) => x.text !== 'Notes' && !/Notes/.test(x.text)) : [];
  const n = b && b.notes;
  ok('I8 the Back menu: Plan and Feedback are 44 circles; Notes is a capsule its own width (44 high, wider than high, rounded to its height, its word shown)', !!b && b.open === 'true' && rounds.length >= 2 && rounds.every(circle)
    && !!n && n.shown && near(n.h, 44, 1) && n.w > n.h + 8 && n.w < b.w / 2 && n.r >= n.h / 2 - 1 && /Notes/.test(n.text) && n.fs >= 12, J({ tabs: b && b.tabs, notes: n, w: b && b.w }));

  await app.emulateDpr(1, 1366, 768);
  await sleep(1600);
  await away(1366);
  const d1 = await app.evalJs(DOORS);
  const hl1 = by(d1, 'left');
  if (hl1) await click(hl1);
  const s = await app.evalJs(MENU(FRONT));
  await reset(1366);
  const rows1 = s ? [...s.folds, ...s.faces] : [];
  const fits = !!s && !!s.sheet && (near(s.w, 286, 2) ? s.right <= s.sheet[0] : (s.w >= 240 && s.w < 286 && s.right <= s.sheet[0] && s.sheet[0] - s.right <= 14));
  console.log('NOTE I9 1366 numbers: ' + J({ menu: s && [s.left, s.right, s.w], sheet: s && s.sheet, overSheetPx: s && s.sheet ? Math.max(0, s.right - s.sheet[0]) : null }));
  ok('I9 1366: the Front menu is 286 wide, or as wide as the margin allows short of the sheet (never over it); its rows\' words are 13 px', !!s && s.open === 'true' && fits && rows1.length >= 2 && rows1.every((x) => near(x.fs, 13, 0.5)), J({ w: s && s.w, menu: s && [s.left, s.right], sheet: s && s.sheet, rows: rows1.slice(0, 6) }));

  const caps = [...((lf && lf.caps) || []), ...((lf2 && lf2.caps) || [])]; const find = (lf && lf.find) || (lf2 && lf2.find);
  ok('I10 every scope and icon capsule in the Front menu wears Find\'s face at Find\'s size (not the browser\'s button font)', caps.length >= 2 && !!find && caps.every((c) => c.bFamily === find.bFamily && c.bSize === find.bSize && c.family === find.family && !/arial/i.test(c.bFamily)), J({ find, caps }));
  const line = (l) => !!l && l.close != null && l.tabs.length >= 1 && Math.abs(l.close - l.tabs[0]) <= 0.5 && l.tabs.every((y) => Math.abs(y - l.tabs[0]) <= 0.5);
  ok('I11 the close stands on the tabs\' line (its centre within half a px of theirs), in the Front menu and the Back', line(lf) && line(lb), J({ front: lf && { close: lf.close, tabs: lf.tabs }, back: lb && { close: lb.close, tabs: lb.tabs } }));
  ok('I12 no line on any side of either menu\'s edge (04a: only its soft shadow)', !!lf && !!lb && !!lf.edge && !!lb.edge && [...lf.edge, ...lb.edge].every((v) => v === 0), J({ front: lf && lf.edge, back: lb && lb.edge }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2-INSIDES VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2-INSIDES VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
