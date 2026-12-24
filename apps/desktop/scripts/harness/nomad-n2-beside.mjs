// nomad-n2-beside.mjs - N2's MENDS, PART J (Fable, Dec 21, 9:23 pm, "Not cleared; the laid-out menu is right, the cut menu is not"; pictures 04a, 04b):
//   1 "The bars are not Nomad's ... A bar here is a thin line in the menu's ink at low strength: no track, no arrows, never white, in both grounds. The font list keeps its own; the menu's own
//      shows only when the menu is cut."
//   2 "Nothing of hers sits under a bar. At 1366 (frame 9) 'Whole document' is cut by the bar. Keep a gutter, or the capsules give way."
//   3 "A door at mid height ... open beside it. When the content fits above or below the point, the rule stands (below the middle opens up, above opens down, the menu's end at the ring). When it
//      fits neither way, the menu opens beside the point: its near side edge at the ring, and the menu standing wherever it fits between the top bar and the foot (16 px clear of each). Only when
//      the window itself cannot hold it does it cut, with the fade and the bar."
// Nomad, a drafted Page; every press real, every bar read from the screen's own pixels:
//   J0  premise: Nomad by day, a drafted Page, doors on the left; the night room answers when asked
//   J1  by day at 1366, from the left side's highest door: every scroller in the Front menu that holds more than it shows draws a bar that is a thin line (4 px or less, its gutter 8 or less),
//       on no track (its gutter's ground is the menu's ground), with no arrows (nothing drawn at either end while it stands mid-way), darker than the sand
//   J2  the same by night: and never white (no channel of the line above 175)
//   J3  nothing of hers sits under a bar: in every cut scroller, at 1366 and at 2560, nothing she can read or press reaches past the scroller's own width, and nothing in it scrolls sideways
//   J4  (successor, Fable, Dec 22, 7:05 am: "The ruling is (b), and it is Nick's own", Decision 4 at 1366: "a menu opens on the roomier side of its point of light, and scrolls inside itself when it is
//       taller than the room"): with under 200 px beside the point the menu opens the roomier way, up or down, its end at the ring, cut with the fade and the bar; at 200 and over it stands beside
//   PARKED, NOT DELETED (the old J4, before the ruling):
//   J4  a door at mid height, 1366: the content fits neither above nor below the highest door, so the menu opens beside it: its near side edge at the door's ring, between the top bar and the foot
//       (16 clear of each), never over her words, and cut only if the window cannot hold it
//   J5  where the content fits, the rule stands: the Back menu from the right side's highest door at 2560 opens up or down, its end at the ring, and is not beside
//   J6  2560, from the left side's highest door: the Front menu stands by the same rule (up or down with its end at the ring and uncut; or, holding more than either way, beside as in J4)
// NOTE lines say what stands above any cut that is left, at both sizes.
// Run: node scripts/harness/nomad-n2-beside.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-beside';
const EXPECTED = 7;
const W = 2560, H = 1250;
const CLEAR = 16;
const DOORS = `[...document.querySelectorAll('.nomad-door')].map((d) => { const b = d.getBoundingClientRect(); const a = getComputedStyle(d, '::after'); const i = parseFloat(a.top);
  return { side: d.getAttribute('data-side'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), ring: Math.round(Number.isFinite(i) && a.content !== 'none' ? b.height / 2 - i : Math.min(10, b.height / 2)) }; }).filter((d) => d.x > 0)`;
// the menu where it stands, the top bar's foot and the corner signs' top, her words, and whether its own scroller is cut
const PLACE = (sel, attr) => `(() => { const p = document.querySelector('${sel}'); if (!p) return null; const b = p.getBoundingClientRect();
  const bar = [...document.querySelectorAll('.chrome-top')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0 && r.top < innerHeight / 2).reduce((a, r) => Math.max(a, r.bottom), 0);
  const foot = [...document.querySelectorAll('.nomad-here')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0 && r.top > innerHeight / 2).reduce((a, r) => Math.min(a, r.top), innerHeight);
  const wd = (document.querySelector('.forward-only-editor') || document.querySelector('.mode-page')).getBoundingClientRect();
  const railEl = document.querySelector('.wz-reorg-rail'); const strip = railEl && getComputedStyle(railEl).visibility !== 'hidden' ? document.querySelector('.desk-frame-strip') : null; const railRight = strip ? strip.getBoundingClientRect().right : 0;
  const body = p.querySelector('.wz-drawer-body'); const view = body ? body.getBoundingClientRect() : b;
  const rows = [...p.querySelectorAll('.nomad-part, .reorg-v2-scope, .wz-type-row, .wz-type-size, .reorg-text-fold-btn, .reorg-v2-style-btn, .wz-front-find')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const said = (e) => ((e.getAttribute('aria-label') || e.innerText || '').trim().split('\\n')[0] || e.className.toString().split(' ')[0]).slice(0, 22);
  return { at: document.documentElement.getAttribute('${attr}'), open: p.getAttribute('data-open'), left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height),
    bar: Math.round(bar), foot: Math.round(foot), words: [Math.round(wd.left), Math.round(wd.right)], railRight: Math.round(railRight), cut: !!body && body.scrollHeight > body.clientHeight + 1, marked: !!body && body.hasAttribute('data-nomad-cut'),
    above: rows.filter((e) => { const r = e.getBoundingClientRect(); return r.bottom <= view.bottom + 1; }).map(said), below: rows.filter((e) => e.getBoundingClientRect().bottom > view.bottom + 1).map(said) }; })()`;
// every cut scroller in the menu: where its bar's gutter stands (after scrolling it to mid-way), and what reaches past its own width
const CUTS = (sel) => `(() => { const p = document.querySelector('${sel}'); if (!p) return [];
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  return [p, ...p.querySelectorAll('*')].filter((e) => shown(e) && /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.clientHeight > 40 && e.scrollHeight > e.clientHeight + 1).map((e, i) => {
    e.setAttribute('data-jcut', String(i)); const s = getComputedStyle(e); const r = e.getBoundingClientRect(); const edge = r.left + e.clientLeft + e.clientWidth;
    const over = [...e.querySelectorAll('button, [role=button], input, li, .wz-type-row, .reorg-v2-scope, .wz-type-size, .wz-sliver-h, label')].filter(shown).map((x) => ({ x, r: x.getBoundingClientRect() }))
      .filter(({ r: q }) => q.right > edge + 0.5).map(({ x, r: q }) => ({ cls: x.className.toString().split(' ')[0], said: ((x.innerText || x.getAttribute('aria-label') || '').trim().split('\\n')[0] || '').slice(0, 20), right: Math.round(q.right), edge: Math.round(edge) }));
    return { i, cls: e.className.toString().split(' ')[0], gutter: Math.round(e.offsetWidth - e.clientWidth - e.clientLeft - (parseFloat(s.borderRightWidth) || 0)), sideways: e.scrollWidth > e.clientWidth + 1, over }; }); })()`;
const near = (a, b, d) => Math.abs(a - b) <= d;

await withHarness(async (app) => {
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(1200); };
  let w = W, h = H;
  const away = async () => { await app.mouseMove(Math.round(w / 2), 40); await sleep(300); };
  const reset = async () => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(700); };
  const doors = async (side) => (await app.evalJs(DOORS)).filter((d) => d.side === side).sort((a, b) => a.y - b.y);
  // a clip of the screen as pixels (rgb), read back through a canvas in the page
  const pixels = async (x, y, cw, ch) => {
    const shot = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x, y, width: cw, height: ch, scale: 1 } });
    return app.evalJs(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${shot.data}'; await i.decode(); const c = document.createElement('canvas'); c.width = ${cw}; c.height = ${ch};
      const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, ${cw}, ${ch}).data; const o = []; for (let k = 0; k < d.length; k += 4) o.push([d[k], d[k + 1], d[k + 2]]); return o; })()`); };
  // one cut scroller's bar, read from the screen: scrolled mid-way, its gutter against a strip of the menu's ground just inside it
  const barOf = async (sel, i) => {
    const g = await app.evalJs(`(() => { const e = document.querySelector('${sel}').querySelector('[data-jcut="${i}"]'); if (!e) return null; e.style.scrollBehavior = 'auto';
      let v = e.parentElement; while (v && !(v.scrollHeight > v.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(v).overflowY))) v = v.parentElement;
      if (v) { const vr = v.getBoundingClientRect(), er = e.getBoundingClientRect(); v.scrollTop += er.top - vr.top - 8; }
      e.scrollTop = Math.round((e.scrollHeight - e.clientHeight) / 2);
      const r = e.getBoundingClientRect(), s = getComputedStyle(e); const vr = v ? v.getBoundingClientRect() : { top: 0, bottom: innerHeight };
      const top = Math.max(r.top + e.clientTop, vr.top), bottom = Math.min(r.top + e.clientTop + e.clientHeight, vr.bottom) - (e.getAttribute('data-nomad-cut') === 'more' || /gradient/.test(s.maskImage || s.webkitMaskImage || '') ? 28 : 2);
      return { x: Math.round(r.left + e.clientLeft + e.clientWidth), w: Math.round(e.offsetWidth - e.clientWidth - e.clientLeft - (parseFloat(s.borderRightWidth) || 0)), y: Math.round(top), h: Math.round(bottom - top) }; })()`);
    if (!g || g.w < 1 || g.h < 40) return { gutter: g, drawn: false };
    await sleep(300);
    const G = await pixels(g.x, g.y, g.w, g.h);
    const S = await pixels(g.x - 7, g.y, 4, g.h);
    const q = (c) => c.map((v) => v >> 3).join(',');
    const mode = (A) => { const m = new Map(); for (const c of A) m.set(q(c), (m.get(q(c)) || 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1])[0][0].split(',').map((v) => v * 8 + 4); };
    const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
    const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    const ground = mode(S), gm = mode(G);
    const rows = []; let widest = 0, hi = 0; const lums = [];
    for (let y = 0; y < g.h; y++) { let n = 0; for (let x = 0; x < g.w; x++) { const c = G[y * g.w + x]; if (dist(c, ground) > 30) { n++; hi = Math.max(hi, ...c); lums.push(lum(c)); } } if (n) { rows.push(y); widest = Math.max(widest, n); } }
    const bands = []; for (const y of rows) { const l = bands[bands.length - 1]; if (l && y - l[1] <= 2) l[1] = y; else bands.push([y, y]); }
    return { gutter: g, drawn: rows.length > 0, trackless: dist(ground, gm) <= 24, ground, gutterGround: gm, bands, widest, hi: hi, line: lums.length ? Math.round(lums.reduce((a, b) => a + b, 0) / lums.length) : null, groundLum: Math.round(lum(ground)) }; };
  const nomadBar = (b, night) => !!b && b.drawn && b.gutter.w <= 8 && b.trackless && b.bands.length === 1 && b.bands[0][0] > 6 && b.bands[0][1] < b.gutter.h - 7 && b.widest <= 4 && (night ? b.hi <= 175 : b.line < b.groundLum);
  const bars = async (sel) => { const cs = await app.evalJs(CUTS(sel)); const out = []; for (const c of cs) out.push({ cls: c.cls, ...(await barOf(sel, c.i)) }); return out; };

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
  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");

  // 2560: the Front menu from the left side's highest door; the Back menu from the right side's
  const fd = (await doors('left'))[0];
  let f = null, fUnder = null; if (fd) { await press(fd); await away(); f = await app.evalJs(PLACE('.wz-sliver-panel', 'data-nomad-front-at')); fUnder = await app.evalJs(CUTS('.wz-sliver-panel')); await reset(); }
  const bd = (await doors('right'))[0];
  let k = null; if (bd) { await press(bd); await away(); k = await app.evalJs(PLACE('.wz-tutor-panel', 'data-nomad-back-at')); await reset(); }
  console.log('NOTE J 2560 front, highest door: ' + J({ door: fd, menu: f }));
  console.log('NOTE J 2560 back, highest door: ' + J({ door: bd, menu: k && { at: k.at, top: k.top, bottom: k.bottom, cut: k.cut } }));

  // 1366, by day then by night
  w = 1366; h = 768;
  await app.emulateDpr(1, w, h); await sleep(1600); await away();
  const sd = (await doors('left'))[0];
  let s = null, sUnder = null, day = []; if (sd) { await press(sd); await away(); s = await app.evalJs(PLACE('.wz-sliver-panel', 'data-nomad-front-at')); sUnder = await app.evalJs(CUTS('.wz-sliver-panel')); day = await bars('.wz-sliver-panel'); await reset(); }
  console.log('NOTE J 1366 front, highest door: ' + J({ door: sd, menu: s }));
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark')");
  const dark = await app.waitFor("document.documentElement.getAttribute('data-nomad-room') === 'dark'", { label: 'the night room', timeout: 8000 }).then(() => true, () => false);
  await sleep(900);
  const nd = (await doors('left'))[0];
  let night = []; if (nd) { await press(nd); await away(); night = await bars('.wz-sliver-panel'); await reset(); }

  ok('J0 premise: Nomad by day, a drafted Page, doors on the left; the night room answers when asked', worn[0] === 'nomad' && worn[1] === 'light' && !!fd && !!f && f.open === 'true' && !!sd && dark, J({ worn, door: fd, dark }));
  ok('J1 by day at 1366, every cut scroller in the Front menu draws a bar that is a thin line in its ink: no track, no arrows, darker than the sand', day.length >= 1 && day.every((b) => nomadBar(b, false)), J(day));
  ok('J2 by night at 1366, the same, and never white', night.length >= 1 && night.every((b) => nomadBar(b, true)), J(night));
  const clean = (u) => Array.isArray(u) && u.every((c) => c.over.length === 0 && !c.sideways);
  ok('J3 nothing of hers sits under a bar: in every cut scroller, at 1366 and at 2560, nothing reaches past its own width and nothing scrolls sideways', !!sUnder && !!fUnder && clean(sUnder) && clean(fUnder), J({ at1366: sUnder, at2560: fUnder }));
  const roomOf = (m) => (m.foot - CLEAR) - (m.bar + CLEAR);
  const beside = (m, d) => !!m && !!d && m.at === 'beside' && (near(m.left, d.x + d.ring, 2) || near(m.right, d.x - d.ring, 2)) && m.top >= m.bar + CLEAR - 1 && m.bottom <= m.foot - CLEAR + 1 && (m.right <= m.words[0] + 0.5 || m.left >= m.words[1] - 0.5) && (!m.cut || m.h >= roomOf(m) - 2);
  const byRule = (m, d) => !!m && !!d && !m.cut && ((m.at === 'low' && near(m.bottom, d.y - d.ring, 2)) || (m.at === 'high' && near(m.top, d.y + d.ring, 2)));
  // PARKED, NOT DELETED (mend J's J4, before Fable's ruling of Dec 22, 7:05 am: "The ruling is (b) ... With under 200 px beside the point, the menu opens the roomier way, up or down"), verbatim:
  //> ok('J4 a door at mid height, 1366: holding more than fits above or below it, the menu opens beside the highest door, its near edge at the ring, between the top bar and the foot (16 clear), off her words, cut only if the window cannot hold it', beside(s, sd), J({ door: sd, menu: s }));
  // the room beside the door, in the words' margin (keys.ts marginOf 'words': the rail's edge, or the window's when it is folded, to the words, 12 clear of each), less the ring
  const side = sd && s ? { left: Math.round((sd.x - sd.ring) - (s.railRight + 12)), right: Math.round((s.words[0] - 12) - (sd.x + sd.ring)) } : null;
  const room = side ? Math.max(side.left, side.right) : null;
  const roomier = (m, d) => !!m && !!d && ((m.at === 'high' && near(m.top, d.y + d.ring, 2) && (m.foot - CLEAR) - (d.y + d.ring) >= (d.y - d.ring) - (m.bar + CLEAR)) || (m.at === 'low' && near(m.bottom, d.y - d.ring, 2) && (d.y - d.ring) - (m.bar + CLEAR) > (m.foot - CLEAR) - (d.y + d.ring))) && (!m.cut || m.marked);
  // PARKED, NOT DELETED (Fable, Dec 23, 12:39 am, 2: "When what it holds needs more, let it take the column down to the glyphs' row, over its own point"), verbatim:
  //> ok('J4 a door at mid height, 1366 (the ruling, Nick\'s Decision 4): under 200 px beside the point the menu opens the roomier way, up or down, its end at the ring, cut with the fade; at 200 and over it stands beside', room != null && (room < 200 ? roomier(s, sd) : beside(s, sd)), J({ door: sd, room: side, menu: s }));
  const over = (m) => !!m && m.at === 'over' && m.top >= m.bar + CLEAR - 1 && m.bottom <= m.foot - CLEAR + 1 && m.right <= m.words[0] + 0.5 && (!m.cut || (m.marked && m.h >= roomOf(m) - 2));
  // the 200 below was 240 less the squeeze (Fable, Dec 23, 10:04 am: a menu is never under 240). It was: under 200 px ... at 200 and over it stands beside, room < 200 ? ...
  ok('J4 a door at mid height, 1366: under 240 px beside the point a menu that fits neither way takes the column over its point, from the top bar to the corner sign, cut with the fade only if that cannot hold it; one that fits opens by the rule; at 240 and over it stands beside', room != null && (room < 240 ? over(s) || (!s.cut && roomier(s, sd)) : beside(s, sd)), J({ door: sd, room: side, menu: s }));
  ok('J5 where it fits, the rule stands: the Back menu from the right side\'s highest door at 2560 opens up or down, its end at the ring, not beside', byRule(k, bd), J({ door: bd, menu: k }));
  ok('J6 2560, from the left side\'s highest door: the Front menu stands by the same rule (up or down, its end at the ring, uncut; or beside as in J4)', byRule(f, fd) || beside(f, fd), J({ door: fd, menu: f }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2-BESIDE VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2-BESIDE VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
