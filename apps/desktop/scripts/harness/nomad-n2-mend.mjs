// nomad-n2-mend.mjs - N2's MENDS, PART A (Fable, Dec 21, 7:32 am, N2 items 1, 2, 4, 5; round 2, Nick's B; pictures 04a, 04b; the Wrizors' choice 3: "A menu stays inside its own margin and never
// covers her words, wherever the point she pressed is"). Nomad by day at 2560 x 1250 (Nick's window), then 1366 x 768, then by night; a Page; every press real, read from what is on screen:
//   M0  premise: Nomad by day, her Page, doors on both sides, both switches off
//   M1  2560: the Front menu from the left side's LOWEST door lies wholly in the margin between the rail and the page's SHEET (not one px over the sheet), on screen, square
//   M2  2560: the same from the left side's highest door, and the Back menu from the right side's lowest door between the sheet and the window's edge
//   M3  nothing of the land draws over an open menu: with the doors layer made pressable for the test, every one of 24 points inside the open Front menu (from the lowest door, by day: the path runs there) finds the menu
//   M4  the point she pressed stays lit while its menu is open: that door alone is marked, orange (the act colour) with its ring at full; Esc puts it out
//   M5  the menu grows from that point: its transform-origin is the door (across, within 6 px) at its near edge (top below a high door, bottom above a low one), and it unfurls (an animation named nomad-unfurl)
//   M6  with both switches off the page wears no handles: no Front or Back handle is drawn (by day and by night)
//   M7  1366: the Front menu from a left door floats from it (it is not the old drawer), never over her words, 260 wide and clear of the sheet (Fable, Dec 21, 11:46 am: pinned)
//   M8  1366: the Back menu from a right door the same; the page and the doors do not move
//   M9  by night at 2560, M1 again
// Run: node scripts/harness/nomad-n2-mend.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-mend';
const EXPECTED = 10;
const W = 2560, H = 1250;
const DOORS = "[...document.querySelectorAll('.nomad-door')].map((d) => { const b = d.getBoundingClientRect(); return { side: d.getAttribute('data-side'), id: d.getAttribute('data-door'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), w: Math.round(b.width) }; }).filter((d) => d.w > 0)";
// the open menu matched by `sel`: its box, corners, shown; the rail, the sheet and her words; its origin and animation; the chain of boxes above it (for the layering)
const MENU = (sel) => `(() => { const p = document.querySelector(${J(sel)}); if (!p) return null; const b = p.getBoundingClientRect(), s = getComputedStyle(p);
  const sheet = document.querySelector('.mode-page').getBoundingClientRect(), words = (document.querySelector('.forward-only-editor') || document.querySelector('.mode-page')).getBoundingClientRect();
  // the rail counts only while it is shown (on a Page it folds into "Here")
  const railEl = document.querySelector('.wz-reorg-rail'), railCs = railEl && getComputedStyle(railEl), rail = !railEl || (railCs.visibility !== 'hidden' && parseFloat(railCs.opacity) > 0.05) ? document.querySelector('.desk-frame-strip') : null;
  // every ancestor that is positioned or makes a stacking layer, with what makes it one (the detail of M3's red)
  const chain = []; for (let e = p; e && e !== document.documentElement; e = e.parentElement) { const c = getComputedStyle(e);
    const why = [c.transform !== 'none' && 't', c.isolation === 'isolate' && 'iso', parseFloat(c.opacity) < 1 && 'op' + c.opacity, c.filter !== 'none' && 'filter', c.backdropFilter && c.backdropFilter !== 'none' && 'bf', c.mixBlendMode !== 'normal' && 'blend',
      /paint|layout|strict|content/.test(c.contain) && 'contain:' + c.contain, c.willChange !== 'auto' && 'wc:' + c.willChange, (c.maskImage || c.webkitMaskImage || 'none') !== 'none' && 'mask', c.scale !== 'none' && 'scale', c.translate !== 'none' && 'tr'].filter(Boolean);
    if (c.position !== 'static' || c.zIndex !== 'auto' || why.length) chain.push((e.id ? '#' + e.id : (e.className && typeof e.className === 'string' ? e.className.split(' ')[0] : e.tagName)) + ':' + c.position + '/' + c.zIndex + (why.length ? '/' + why.join(',') : '')); }
  return { open: p.getAttribute('data-open'), shown: parseFloat(s.opacity) > 0.5 && s.visibility !== 'hidden', left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height),
    radius: Math.max(...[s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map((v) => parseFloat(v) || 0)),
    railRight: rail ? Math.round(rail.getBoundingClientRect().right) : 0, sheetLeft: Math.round(sheet.left), sheetRight: Math.round(sheet.right), wordsLeft: Math.round(words.left), wordsRight: Math.round(words.right),
    origin: s.transformOrigin, anim: s.animationName, vw: innerWidth, vh: innerHeight, at: [document.documentElement.getAttribute('data-nomad-front-at'), document.documentElement.getAttribute('data-nomad-back-at')], chain }; })()`;
const FRONT = '.wz-sliver-panel';
const BACK = '.wz-tutor-panel';
const onScreen = (m) => !!m && m.shown && m.open === 'true' && m.top >= 0 && m.bottom <= m.vh && m.left >= 0 && m.right <= m.vw && m.w >= 200 && m.radius <= 0.5;
const inLeftMargin = (m) => onScreen(m) && m.left >= m.railRight - 1 && m.right <= m.sheetLeft;
const inRightMargin = (m) => onScreen(m) && m.left >= m.sheetRight && m.right <= m.vw;
// 24 points over the open menu: what is drawn on top at each, with the doors layer made pressable so its path and points count
const OVER = (sel) => `(() => { const p = document.querySelector(${J(sel)}); if (!p) return null; const b = p.getBoundingClientRect(); const st = document.createElement('style'); st.textContent = '.nomad-doors, .nomad-doors * { pointer-events:auto !important; }'; document.head.appendChild(st);
  const bad = []; let n = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 4; j++) { const x = b.left + (b.width * i) / 7, y = b.top + (b.height * j) / 5; const e = document.elementFromPoint(x, y); n++; if (!e || !p.contains(e)) bad.push([Math.round(x), Math.round(y), e ? (e.getAttribute('class') || e.tagName) : null]); }
  st.remove(); return { n, bad }; })()`;
// the act colour, as the browser resolves it
const ACT = "(() => { const t = document.createElement('i'); t.style.color = 'var(--nomad-act)'; document.body.appendChild(t); const c = getComputedStyle(t).color; t.remove(); return c; })()";
const LIT = "[...document.querySelectorAll('.nomad-door[data-lit]')].map((d) => ({ id: d.getAttribute('data-door'), color: getComputedStyle(d).color, ring: parseFloat(getComputedStyle(d, '::after').opacity) }))";
const HANDLES = "[...document.querySelectorAll('.wz-sliver-grip, .wz-tutor-grip')].filter((g) => { const b = g.getBoundingClientRect(), s = getComputedStyle(g); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.05 && b.right > 0 && b.left < innerWidth; }).map((g) => g.className)";

await withHarness(async (app) => {
  const click = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(1100); };
  const away = async (w = W) => { await app.mouseMove(Math.round(w / 2), 40); await sleep(300); };
  const reset = async (w = W) => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(w); await sleep(700); };
  const by = (ds, side, low) => ds.filter((d) => d.side === side).sort((a, b) => low ? b.y - a.y : a.y - b.y)[0];
  const open = async (door, sel) => { if (!door) return null; await click(door); return app.evalJs(MENU(sel)); };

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
  await app.evalJs('document.activeElement && document.activeElement.blur()');
  await away();

  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room'), document.documentElement.hasAttribute('data-nomad-on-page'), document.documentElement.hasAttribute('data-nomad-laid-out')]");
  const doors0 = await app.evalJs(DOORS);
  ok('M0 premise: Nomad by day, her Page, doors on both sides, both switches off', worn[0] === 'nomad' && worn[1] === 'light' && !worn[2] && !worn[3] && !!by(doors0, 'left') && !!by(doors0, 'right'), J({ worn, doors0 }));

  // M1, M3, M4, M5: the Front menu from the left side's lowest door, by day
  const ll = by(doors0, 'left', true);
  const m1 = await open(ll, FRONT);
  const over = await app.evalJs(OVER(FRONT));
  const act = await app.evalJs(ACT);
  const lit = await app.evalJs(LIT);
  await reset();
  const litAfter = await app.evalJs(LIT);
  ok('M1 2560: the Front menu from the left side\'s lowest door lies wholly between the rail and the page\'s sheet, on screen, square', inLeftMargin(m1), J({ door: ll, menu: m1 }));
  ok('M3 nothing of the land draws over the open menu (24 points inside it, the doors layer made pressable)', !!over && over.n === 24 && over.bad.length === 0, J({ over, chain: m1 && m1.chain }));
  ok('M4 the point she pressed stays lit while its menu is open: that door alone, orange with its ring at full; Esc puts it out', !!ll && lit.length === 1 && lit[0].id === ll.id && lit[0].color === act && lit[0].ring >= 0.9 && litAfter.length === 0, J({ door: ll && ll.id, act, lit, litAfter }));
  const ox = m1 ? parseFloat(String(m1.origin).split(' ')[0]) : NaN, oy = m1 ? parseFloat(String(m1.origin).split(' ')[1]) : NaN;
  const lowMenu = !!m1 && !!ll && m1.bottom <= ll.y;
  // PARKED, NOT DELETED (NOMAD N2 mend J, Fable, Dec 21, 9:23 pm, item 3: beside the door, the menu unfurls from its near edge across and from the door down). As it stood:
  //>ok('M5 the menu grows from that point: its transform-origin is the door across (6 px) at its near edge, and it unfurls (nomad-unfurl)', !!m1 && !!ll && Math.abs(m1.left + ox - ll.x) <= 6 && Math.abs(oy - (lowMenu ? m1.h : 0)) <= 6 && /nomad-unfurl/.test(m1.anim), J({ door: ll, origin: m1 && m1.origin, anim: m1 && m1.anim, box: m1 && [m1.left, m1.top, m1.w, m1.h] }));
  const besideGrow = !!m1 && !!ll && Array.isArray(m1.at) && m1.at[0] === 'beside' && (Math.abs(ox) <= 6 || Math.abs(ox - m1.w) <= 6) && Math.abs(m1.top + oy - ll.y) <= 6;
  ok('M5 the menu grows from that point: its transform-origin is the door across (6 px) at its near edge, or beside it its near edge across and the door down (mend J), and it unfurls (nomad-unfurl)', !!m1 && !!ll && ((Math.abs(m1.left + ox - ll.x) <= 6 && Math.abs(oy - (lowMenu ? m1.h : 0)) <= 6) || besideGrow) && /nomad-unfurl/.test(m1.anim), J({ door: ll, at: m1 && m1.at, origin: m1 && m1.origin, anim: m1 && m1.anim, box: m1 && [m1.left, m1.top, m1.w, m1.h] }));

  // M2: from the left side's highest door, and the Back menu from the right side's lowest
  const m2a = await open(by(doors0, 'left'), FRONT); await reset();
  const m2b = await open(by(doors0, 'right', true), BACK); await reset();
  ok('M2 2560: the Front menu from the highest left door, and the Back menu from the lowest right door, each wholly in its margin (never over the sheet)', inLeftMargin(m2a) && inRightMargin(m2b), J({ front: m2a, back: m2b }));

  // M6: no handles with both switches off, by day; then by night
  const hDay = await app.evalJs(HANDLES);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark')");
  await sleep(1200);
  const hNight = await app.evalJs(HANDLES);
  ok('M6 with both switches off the page wears no handles (by day and by night)', hDay.length === 0 && hNight.length === 0, J({ hDay, hNight }));

  // M9: by night, M1 again
  const doorsN = await app.evalJs(DOORS);
  const m9 = await open(by(doorsN, 'left', true), FRONT); await reset();
  ok('M9 by night at 2560, the Front menu from the lowest left door lies wholly between the rail and the sheet', inLeftMargin(m9), J({ menu: m9 }));

  // M7, M8: 1366 x 768 by day
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light')");
  await sleep(1600);
  await away(1366);
  const PAGE_AT = "(() => { const q = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(q.left), Math.round(q.right)]; })()";
  const s0 = { page: await app.evalJs(PAGE_AT), doors: await app.evalJs(DOORS) };
  const m7 = await open(by(s0.doors, 'left'), FRONT); await reset(1366);
  const lr = by(s0.doors, 'right', true);
  const m8 = await open(lr, BACK);
  const s1 = { page: await app.evalJs(PAGE_AT), doors: await app.evalJs(DOORS) };
  await reset(1366);
  const overSheet = (m, side) => m ? (side === 'left' ? Math.max(0, m.right - m.sheetLeft) : Math.max(0, m.sheetRight - m.left)) : null;
  // PARKED, NOT DELETED (Fable, Dec 21, 11:46 am: '1366: 260 wide, clear of the sheet ... Pin it in M7'):
  //>ok('M7 1366: the Front menu from a left door floats from it (not the old drawer), on screen, never over her words', onScreen(m7) && !!m7.at[0] && m7.right <= m7.wordsLeft, J({ overSheetPx: overSheet(m7, 'left'), menu: m7 }));
  ok('M7 1366: the Front menu from a left door floats from it (not the old drawer), on screen, 260 wide and clear of the sheet (Fable, 11:46 am)', onScreen(m7) && !!m7.at[0] && m7.right <= m7.wordsLeft && Math.abs(m7.w - 260) <= 2 && overSheet(m7, 'left') === 0, J({ overSheetPx: overSheet(m7, 'left'), menu: m7 }));
  const still = Math.abs(s0.page[0] - s1.page[0]) <= 1 && Math.abs(s0.page[1] - s1.page[1]) <= 1 && s1.doors.length === s0.doors.length && s0.doors.every((d, i) => Math.abs(d.x - s1.doors[i].x) <= 1 && Math.abs(d.y - s1.doors[i].y) <= 1);
  console.log('NOTE M7/M8 1366 numbers (px over the sheet): ' + J({ front: m7 && { menu: [m7.left, m7.right, m7.w], sheet: [m7.sheetLeft, m7.sheetRight], over: overSheet(m7, 'left') }, back: m8 && { menu: [m8.left, m8.right, m8.w], sheet: [m8.sheetLeft, m8.sheetRight], over: overSheet(m8, 'right') } }));
  ok('M8 1366: the Back menu from a right door floats from it, never over her words; the page and the doors do not move', onScreen(m8) && !!m8.at[1] && m8.left >= m8.wordsRight && still, J({ overSheetPx: overSheet(m8, 'right'), menu: m8, before: s0, open: s1 }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2-MEND VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2-MEND VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
