// nomad-n1c-circles.mjs - NOMAD ROUND 2, N1c: THE CIRCLE ON EVERY GLYPH (Nick, Dec 18, note B: "When a user scrolls over a glyph, an orange circle animated in around it, when they click, the glyph turns
// orange too, and the circle stays lit"; the Wrizors' system sheet 09; round 2 ruled Dec 19, 12:54 pm). A fresh device asks for Nomad and takes a Page; every gesture is real input (CDP mouse and keys),
// and every reading is what is on screen (the host's ::after, its colour and its paint):
//   K1  at rest, by night: the mode she is in is an orange glyph in a lit circle (the act colour, a solid ring, 28 to 40 px, round); Search, not current, shows no circle
//   K2  the pointer over Search: an orange circle comes in round it (solid, the act colour); the glyph itself stays her ink; Search neither moves nor grows
//   K3  the pointer leaves: the circle goes
//   K4  keyboard focus (real Tab presses) on a glyph: its circle is drawn dashed, in the act colour, and no square focus outline is drawn round it
//   K5  the corner sign ("where she is", bottom left) is an orange glyph in a lit circle, round its glyph and not its word
//   K6  the rail, stood by keyboard focus on the corner sign (real Tab presses): the pointer over one of its places brings an orange circle round that glyph alone; the other places show none
//   K7  by day the same, in the day's act colour (#A65300, 3:1 or more on the sand): the mode she is in lit, Search circled under the pointer
//   K8  no circle takes a press: the point under every circle's edge is still its own host or what lies beneath, never the circle
//   K10 the rail draws no box: the row under the pointer stands on the ground (no background, no visible border) while its glyph is circled
//   K11 the rail's three dots stand in no frame (no visible border, no background)
//   K12 the modes rise as a column (Nick's C, picture 03b): the pointer resting on the mode she is in (its sign, bottom right) opens the others above it, one over another on its line,
//       in their order (Free Write highest), Boards nearest the sign, none overlapping
//   K13 the word of the mode under the pointer comes out to its left, level with it, on screen, covering no mode
//   K14 the pointer gone, the column folds back into its sign
//   K15 the mode under the pointer stands in no box: its circle alone (the frames showed a square behind it)
//   K16 the open rail rises from the bottom-left corner (Nick's B, picture 03a): the places and the foot stand together (the last place to the bin, 48 px or less), above the corner sign, none cut off at the top
//   K17 no hairline above the bin (open space, as the rail's break)
//   K9  another theme (read back from <html>) draws none of Nomad's circles
// Run: node scripts/harness/nomad-n1c-circles.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-n1c';
const ED = '.forward-only-editor';
const MODE = ".desk-mode-strip > .desk-mode-tab[aria-selected='true']";
const SEARCH = '.reorg-top-search';
const HERE = '.nomad-here';
// SUCCESSOR (FIX; K2 and K3 are retired below: Search left the top row, Nick, Dec 30). The old line, verbatim:
//> const EXPECTED = 17;
const EXPECTED = 15;

// a host's circle, read off its ::after: shown, paint (solid colour or a dashed conic), size, centre; and the host's own colour and box
const RING = (sel) => `(() => { const el = document.querySelector(${J(sel)}); if (!el) return null; const a = getComputedStyle(el, '::after'), s = getComputedStyle(el), b = el.getBoundingClientRect();
  const w = parseFloat(a.width), h = parseFloat(a.height), left = parseFloat(a.left), top = parseFloat(a.top), ml = parseFloat(a.marginLeft), mt = parseFloat(a.marginTop);
  return { shown: a.content !== 'none' && Number(a.opacity) >= 0.9 && a.display !== 'none', opacity: Number(a.opacity), color: a.backgroundColor, image: a.backgroundImage.slice(0, 160), mask: (a.webkitMaskImage || a.maskImage || 'none').slice(0, 60),
    radius: a.borderTopLeftRadius, w, h, cx: b.left + left + ml + w / 2, cy: b.top + top + mt + h / 2, press: a.pointerEvents, host: s.color, outline: s.outlineStyle === 'none' || parseFloat(s.outlineWidth) === 0,
    box: { x: b.left, y: b.top, w: b.width, h: b.height } }; })()`;
const token = (name) => `(() => { const p = document.createElement('i'); p.style.color = 'var(${name})'; document.body.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`;
const rgb = (c) => (String(c).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const lum = (c) => { const [r, g, b] = rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const solid = (r, act) => !!r && r.shown && r.color === act && /none/.test(r.image) && /radial-gradient/.test(r.mask) && r.radius === '50%' && r.w >= 28 && r.w <= 40 && Math.abs(r.w - r.h) <= 1;
const dashed = (r, act) => !!r && r.shown && /repeating-conic-gradient/.test(r.image) && r.image.includes(act) && r.radius === '50%';

await withHarness(async (app) => {
  const ev = (s) => app.evalJs(s);
  const ring = (sel) => ev(RING(sel));
  const centre = async (sel) => { const r = await ring(sel); return r ? [Math.round(r.box.x + r.box.w / 2), Math.round(r.box.y + r.box.h / 2)] : null; };
  const away = async () => { await app.mouseMove(683, 330); await sleep(320); };
  const over = async (sel) => { const c = await centre(sel); if (!c) return null; await app.mouseMove(c[0], c[1]); await sleep(320); return ring(sel); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: PAGE, text: 'The morning light came in low across the table, and she began to write.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await ev(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/page/${PAGE}')`);
  await app.reload();
  await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search is in the rail, whose glyphs' circles K6 holds). The old line, verbatim:
  //> await app.waitFor(`!!document.querySelector(${J(HERE)}) && !!document.querySelector(${J(MODE)}) && !!document.querySelector(${J(SEARCH)})`, { label: 'the corner sign, the mode and Search', timeout: 12000 });
  await app.waitFor(`!!document.querySelector(${J(HERE)}) && !!document.querySelector(${J(MODE)})`, { label: 'the corner sign and the mode', timeout: 12000 });
  await ev("document.documentElement.setAttribute('data-room', 'dark')");
  await sleep(1400);
  await away();

  const theme = await ev("document.documentElement.getAttribute('data-theme')"), room = await ev("document.documentElement.getAttribute('data-nomad-room')");
  const act = await ev(token('--nomad-act')), ink = await ev(token('--nomad-ink'));
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search is in the rail, whose glyphs' circles K6 holds). The old line, verbatim:
  //> const mode0 = await ring(MODE), search0 = await ring(SEARCH);
  const mode0 = await ring(MODE);
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search is in the rail, whose glyphs' circles K6 holds). The old line, verbatim:
  //> ok('K1 at rest, by night: the mode she is in is an orange glyph in a lit circle; Search, not current, shows no circle', theme === 'nomad' && room === 'dark' && solid(mode0, act) && mode0.host === act && !!search0 && !search0.shown, J({ theme, room, act, mode0, search0 }));
  ok('K1 at rest, by night: the mode she is in is an orange glyph in a lit circle', theme === 'nomad' && room === 'dark' && solid(mode0, act) && mode0.host === act, J({ theme, room, act, mode0 }));

  // RETIRED (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search is in the rail, whose glyphs' circles K6 holds): Search stands at the top no more. K2 and K3 as they stood, verbatim:
  //> const search1 = await over(SEARCH);
  //> ok('K2 the pointer over Search: an orange circle comes in round it; the glyph stays her ink; Search neither moves nor grows', solid(search1, act) && search1.host !== act && Math.abs(search1.box.x - search0.box.x) < 0.5 && Math.abs(search1.box.w - search0.box.w) < 0.5 && Math.abs(search1.cx - (search1.box.x + search1.box.w / 2)) <= 1.5, J({ search1, ink }));
  //> await away();
  //> const search2 = await ring(SEARCH);
  //> ok('K3 the pointer leaves: the circle goes', !!search2 && !search2.shown, J(search2));

  // real Tab presses until a glyph host holds the focus
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search is in the rail, whose glyphs' circles K6 holds). The old line, verbatim:
  //> const HOSTS = ".reorg-top-search, .reorg-top-notes, .desk-mode-strip > .desk-mode-tab, .desk-mode-strip > .page-plan-door, .nomad-here, .wz-drawer-tab";
  const HOSTS = ".desk-mode-strip > .desk-mode-tab, .desk-mode-strip > .page-plan-door, .nomad-here, .wz-drawer-tab";
  await ev('document.activeElement && document.activeElement.blur()');
  let focused = null;
  for (let i = 0; i < 40 && !focused; i++) {
    await app.key('Tab'); await sleep(120);
    focused = await ev(`(() => { const a = document.activeElement; if (!a || !a.matches(${J(HOSTS)}) || a.matches("[data-mark='true']")) return null; a.setAttribute('data-k4', '1'); return a.className || a.tagName; })()`);
  }
  await sleep(320);
  const foc = focused ? await ring('[data-k4="1"]') : null;
  ok('K4 keyboard focus (real Tab presses) on a glyph: its circle is dashed, in the act colour, and no square focus outline is drawn', !!foc && dashed(foc, act) && foc.outline, J({ focused, foc }));
  await ev("document.querySelector('[data-k4]')?.removeAttribute('data-k4'); document.activeElement && document.activeElement.blur()");
  await away();

  const here = await ring(HERE);
  const svg = await ev(`(() => { const s = document.querySelector('${HERE} svg'); if (!s) return null; const b = s.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; })()`);
  ok('K5 the corner sign is an orange glyph in a lit circle, round its glyph and not its word', solid(here, act) && here.host === act && !!svg && Math.abs(here.cx - svg.cx) <= 2 && Math.abs(here.cy - svg.cy) <= 2, J({ here, svg }));

  // the rail: real Tab presses onto the corner sign open it (nomad-s2b-live B1: the focus on the cairn stands the rail; a press there, in this file's order, after the focus had been taken off, left it
  // folded on the second run); the pointer over a place then circles that glyph alone, and moving the pointer leaves the focus where it is
  await ev('document.activeElement && document.activeElement.blur()');
  for (let i = 0; i < 40; i++) { if (await ev(`!!document.activeElement && document.activeElement.matches(${J(HERE)})`)) break; await app.key('Tab'); await sleep(120); }
  await app.waitFor("(() => { const r = document.querySelector('.wz-reorg-rail'); return !!r && getComputedStyle(r).visibility === 'visible'; })()", { label: 'the rail standing', timeout: 5000 }).catch(() => {}); await sleep(500);
  // each place is reached at its glyph's own centre (the first run aimed 14 px in from the row's left and reached none); what was hit is kept for the record
  const places = await ev("[...document.querySelectorAll('.wz-reorg-rail .wz-reorg-doors > .wz-strip-item')].map((el, i) => { el.setAttribute('data-k6', String(i)); const g = el.querySelector('.wz-strip-glyph'); const b = (g || el).getBoundingClientRect(); const hit = b.width ? document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) : null; return { i, reach: !!hit && el.contains(hit), hit: hit ? (hit.className && hit.className.baseVal === undefined ? String(hit.className).slice(0, 40) : hit.tagName) : null, active: el.classList.contains('active'), here: document.documentElement.getAttribute('data-nomad-here') }; })");
  const pick = places.find((p) => p.reach && !p.active);
  let k6 = null;
  if (pick) {
    const g = `[data-k6="${pick.i}"] > .wz-strip-glyph`;
    const b = await ev(`(() => { const e = document.querySelector('${g}'); const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()`);
    await app.mouseMove(b[0], b[1]); await sleep(320);
    const mine = await ring(g);
    // PARKED, NOT DELETED (vw1 check 7, N2's pair 50741935150: the :not([data-k6]) inside the collection hid the whole-set shape from check 7; the same read, filtered in the page):
    //> const others = await ev(`[...document.querySelectorAll('.wz-reorg-rail .wz-reorg-doors > .wz-strip-ITEM:not([data-k6="${pick.i}"]):not(.active) > .wz-strip-glyph')].map((e) => Number(getComputedStyle(e, '::after').opacity))`);
    const others = await ev(`[...document.querySelectorAll('.wz-reorg-rail .wz-reorg-doors > .wz-strip-item')].filter((e) => e.getAttribute('data-k6') !== '${pick.i}' && !e.classList.contains('active') && e.querySelector(':scope > .wz-strip-glyph')).map((e) => Number(getComputedStyle(e.querySelector(':scope > .wz-strip-glyph'), '::after').opacity))`);
    const row = await ev(`(() => { const s = getComputedStyle(document.querySelector('[data-k6="${pick.i}"]')); const side = (k) => parseFloat(s['border' + k + 'Width']) > 0 && !/rgba\\(.*, 0\\)$|transparent/.test(s['border' + k + 'Color']); return { bg: s.backgroundColor, img: s.backgroundImage, shadow: s.boxShadow, sides: ['Top', 'Right', 'Bottom', 'Left'].filter(side) }; })()`);
    k6 = { pick, mine, others, row };
  }
  ok('K6 the rail, stood by the focus on the corner sign (real Tab presses): the pointer over a place brings an orange circle round that glyph alone', !!k6 && solid(k6.mine, act) && k6.others.length >= 2 && k6.others.every((o) => o < 0.1), J({ places, k6 }));
  // K16-K17 read on the rail standing (the pointer still on its place)
  const col16 = await ev("(() => { const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), w: Math.round(r.width) }; }; const rail = document.querySelector('.wz-reorg-rail'); const places = [...document.querySelectorAll('.wz-reorg-rail .wz-reorg-doors > .wz-strip-item')]; const foot = [...document.querySelectorAll('.wz-reorg-rail .wz-strip-foot .wz-strip-item, .wz-reorg-rail .wz-strip-foot .wz-rail-more')].filter((e) => e.getBoundingClientRect().width); const items = [...rail.querySelectorAll('.wz-strip-item, .wz-reorg-pin, .wz-rail-more')].filter((e) => e.getBoundingClientRect().width); const sep = document.querySelector('.wz-reorg-rail .wz-strip-sep'); const ss = sep && getComputedStyle(sep); return { vh: innerHeight, lastPlace: box(places[places.length - 1]), firstFoot: box(foot[0]), lastFoot: box(foot[foot.length - 1]), top: Math.min(...items.map((e) => e.getBoundingClientRect().top)), here: box(document.querySelector('.nomad-here')), sep: ss ? { bg: ss.backgroundColor, h: sep.getBoundingClientRect().height, borders: ['Top', 'Bottom'].map((k) => ss['border' + k + 'Width'] + ' ' + ss['border' + k + 'Color']) } : null }; })()");
  ok('K16 the open rail rises from the bottom-left corner: the places and the foot together (the last place to the bin 48 px or less), above the corner sign, none cut off at the top', !!col16 && !!col16.lastPlace && !!col16.firstFoot && col16.firstFoot.top - col16.lastPlace.bottom <= 48 && !!col16.here && col16.lastFoot.bottom <= col16.here.top + 2 && col16.top >= 0, J(col16));
  ok('K17 no hairline above the bin (open space, as the rail\'s break)', !!col16 && (!col16.sep || (/rgba\(0, 0, 0, 0\)|transparent/.test(col16.sep.bg) && col16.sep.borders.every((b) => /^0px|rgba\(0, 0, 0, 0\)|transparent/.test(b)))), J(col16 && col16.sep));
  await app.key('Escape'); await sleep(300);
  // Esc out of the rail lands the focus on her mode (nomad-tabtip-live T4b), whose circle is then rightly dashed: the focus is taken off before the day is read
  await ev('document.activeElement && document.activeElement.blur()'); await away();

  // K8: no circle takes a press (pointer-events none on every one drawn)
  const press = await ev(`[...document.querySelectorAll(${J(HOSTS + ', .wz-reorg-rail .wz-strip-item > .wz-strip-glyph')})].map((e) => getComputedStyle(e, '::after').pointerEvents)`);
  const clear = (s) => !!s && /rgba\(0, 0, 0, 0\)|transparent/.test(s.bg) && s.img === 'none' && (s.shadow === 'none' || !s.shadow) && s.sides.length === 0;
  ok('K10 the rail draws no box: the row under the pointer stands on the ground while its glyph is circled', !!k6 && clear(k6.row) && solid(k6.mine, act), J(k6 && k6.row));
  const more = await ev("(() => { const e = document.querySelector('.wz-reorg-rail .wz-rail-more'); if (!e) return null; const s = getComputedStyle(e); const side = (k) => parseFloat(s['border' + k + 'Width']) > 0 && !/rgba\\(.*, 0\\)$|transparent/.test(s['border' + k + 'Color']); return { bg: s.backgroundColor, img: s.backgroundImage, shadow: s.boxShadow, sides: ['Top', 'Right', 'Bottom', 'Left'].filter(side) }; })()");
  ok('K11 the rail\'s three dots stand in no frame', clear(more), J(more));
  // K12-K14 the modes' column, by real pointer
  await away(); await sleep(300);
  const MODES = '.desk-mode-strip > .desk-mode-tab, .desk-mode-strip > .page-plan-door';
  const readCol = () => ev(`[...document.querySelectorAll(${J(MODES)})].map((e) => { const r = e.getBoundingClientRect(); return { key: e.getAttribute('data-mode-key') || (e.hasAttribute('data-page-plan-door') ? 'boards' : '?'), sel: e.getAttribute('aria-selected') === 'true', shown: r.width > 0 && getComputedStyle(e).display !== 'none', cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) }; })`);
  const sign = await centre(".desk-mode-strip > .desk-mode-tab[aria-selected='true']");
  let col = null;
  if (sign) { await app.mouseMove(sign[0], sign[1]); await sleep(450); col = await readCol(); }
  const signAt = col && col.find((m) => m.sel), rest = col ? col.filter((m) => !m.sel && m.shown) : [];
  const vw = await ev('innerWidth'), vh = await ev('innerHeight');
  const stacked = rest.length >= 4 && rest.every((m, i) => Math.abs(m.cx - signAt.cx) <= 3 && (i === 0 || m.top >= rest[i - 1].bottom - 1)) && rest[rest.length - 1].bottom <= signAt.top + 1;
  ok('K12 the modes rise as a column above the mode she is in (bottom right): one over another on its line, in their order, Free Write highest, Boards nearest the sign', !!signAt && signAt.right >= vw - 60 && signAt.bottom >= vh - 60 && stacked && rest[0].key === 'freewrite' && rest[rest.length - 1].key === 'boards', J({ vw, vh, col }));
  const target = rest.find((m) => m.key === 'revise') || rest[1];
  let k13 = null;
  if (target) { await app.mouseMove(target.cx, target.cy); await sleep(450); k13 = { target, tip: await ev("(() => { const t = document.querySelector('.wz-rail-tip[data-nomad-tip]'); if (!t) return null; const r = t.getBoundingClientRect(); return { text: t.textContent, left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom), cy: Math.round(r.top + r.height / 2) }; })()"), col: await readCol() }; }
  const covers = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  ok('K13 the word of the mode under the pointer comes out to its left, level with it, on screen, covering no mode', !!k13 && !!k13.tip && k13.tip.right <= k13.target.left && Math.abs(k13.tip.cy - k13.target.cy) <= 4 && k13.tip.left >= 0 && k13.tip.top >= 0 && k13.tip.bottom <= vh && k13.col.filter((m) => m.shown).every((m) => !covers(k13.tip, m)), J(k13));
  const k15 = target ? await ev(`(() => { const e = document.querySelector(".desk-mode-strip > .desk-mode-tab[data-mode-key='${target.key}']"); if (!e) return null; const s = getComputedStyle(e); const side = (k) => parseFloat(s['border' + k + 'Width']) > 0 && !/rgba\\(.*, 0\\)$|transparent/.test(s['border' + k + 'Color']); return { hover: e.matches(':hover'), bg: s.backgroundColor, img: s.backgroundImage, shadow: s.boxShadow, sides: ['Top', 'Right', 'Bottom', 'Left'].filter(side) }; })()`) : null;
  ok('K15 the mode under the pointer stands in no box: its circle alone', !!k15 && k15.hover && clear(k15), J(k15));
  await away(); await sleep(500);
  const folded = await readCol();
  ok('K14 the pointer gone, the column folds back into its sign', folded.filter((m) => m.shown).length === 1 && folded.find((m) => m.shown).sel, J(folded));
  ok('K8 no circle takes a press', press.length >= 4 && press.every((p) => p === 'none'), J(press));

  // K7 by day
  await ev("document.documentElement.setAttribute('data-room', 'light')"); await sleep(900); await away();
  const dayRoom = await ev("document.documentElement.getAttribute('data-nomad-room')"), dayAct = await ev(token('--nomad-act')), ground = await ev(token('--nomad-ground'));
  const dMode = await ring(MODE), dSearch = await over(SEARCH);
  // SUCCESSOR (FIX; Search left the top row (Nick, Dec 30, 7:14 am), as at K2 and K3 above). The old line, verbatim:
  //> ok('K7 by day the same, in the day\'s act colour (3:1 or more on the sand): the mode she is in lit, Search circled under the pointer', dayRoom === 'light' && dayAct !== act && ratio(dayAct, ground) >= 3 && solid(dMode, dayAct) && dMode.host === dayAct && solid(dSearch, dayAct), J({ dayRoom, dayAct, ground, ratio: ratio(dayAct, ground).toFixed(2), dMode, dSearch }));
  ok('K7 by day the same, in the day\'s act colour (3:1 or more on the sand): the mode she is in lit', dayRoom === 'light' && dayAct !== act && ratio(dayAct, ground) >= 3 && solid(dMode, dayAct) && dMode.host === dayAct, J({ dayRoom, dayAct, ground, ratio: ratio(dayAct, ground).toFixed(2), dMode, dSearch }));
  await away();

  // K9 another theme
  await ev("document.documentElement.setAttribute('data-theme', 'machina')"); await sleep(600);
  const worn = await ev("document.documentElement.getAttribute('data-theme')");
  const m = await over(SEARCH), mm = await ring(MODE);
  ok('K9 another theme draws none of Nomad\'s circles', worn === 'machina' && (!m || !m.shown || !/radial-gradient/.test(m.mask)) && (!mm || !/radial-gradient/.test(mm.mask)), J({ worn, m, mm }));
  await ev("document.documentElement.setAttribute('data-theme', 'nomad')");
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N1C-CIRCLES VERIFY: PASS (${checks.length} checks)` : `NOMAD-N1C-CIRCLES VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
