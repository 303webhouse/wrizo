// nomad-n2-cut.mjs - N2's MENDS, PART I (Fable, Dec 21, 3:48 pm, "Three things stand between f50fec22c and a name"; pictures 04a and 05b):
//   1 "A cut menu must say it is cut ... When the content is taller than the room: the last 24 px above the foot fade out, and the thin scrollbar is drawn at rest. When it fits: neither."
//   2 "Faces 36 at 2560 and 32 at 1366, fold rows stay 44."
//   3 "The laid-out menu is 380 wide at 2560, as 05b draws it ... the menu's edge stands clear and the handle sits in its ring between the menu and the page, as drawn. At 1366: your 260, clear of the sheet."
//   4 "one chevron on every fold row, the thin one ... and the '?' beside Page Settings ... a bare '?' in one of your circles"
// Nomad by day, a drafted Page; every press real, read from what is on screen:
//   I0  premise: Nomad by day, a drafted Page, doors on the left
//   I1  a cut menu says so: at 1366 from the left side's highest door the menu is taller than its room; every scroller in it that is cut fades its last 24 px and draws the thin scrollbar at rest,
//       and every one that is not cut does neither (read too at 2560 from the highest door and from the deep ground)
//   I2  a menu that fits says nothing: the Back menu from the right side's highest door at 2560: nothing cut, nothing faded, no thin scrollbar
//   I3  the faces' rows are 36 high at 2560 and 32 at 1366; the fold rows stay 44
//   I4  laid out at 2560: the Front menu is 380 wide; the handle stands between the menu's edge and the page, in its ring, clear of the close
//   I5  laid out at 1366: 260 wide, clear of the sheet
//   I6  one chevron on every fold row, the thin one: no filled or small arrow beside it, floating or laid out
//   I7  the "?" beside a fold is bare, in a circle: no box of another theme's
// NOTE lines say what stands above the cut, at both sizes, from the same doors.
// Run: node scripts/harness/nomad-n2-cut.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-cut';
const EXPECTED = 8;
const W = 2560, H = 1250;
const SWITCH = "[data-tc-row='menusOnPage'] [role='switch']";
const LAID = "[data-tc-row='menusLaidOut'] [role='switch']";
const DOORS = "[...document.querySelectorAll('.nomad-door')].map((d) => { const b = d.getBoundingClientRect(); return { side: d.getAttribute('data-side'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; }).filter((d) => d.x > 0)";
const MENU = (sel = '.wz-sliver-panel') => `(() => { const p = document.querySelector('${sel}'); if (!p) return null; const b = p.getBoundingClientRect();
  const R = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden]:not(.wz-type-list-inline)'); };
  const all = (s) => [...p.querySelectorAll(s)].filter(shown);
  const scrolls = (e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.clientHeight > 40;
  const sc = [p, ...p.querySelectorAll('*')].find((e) => scrolls(e) && e.scrollHeight > e.clientHeight + 1) || null;
  const mask = (e) => { const s = getComputedStyle(e); return s.maskImage && s.maskImage !== 'none' ? s.maskImage : (s.webkitMaskImage || 'none'); };
  const scs = [p, ...p.querySelectorAll('*')].filter((e) => scrolls(e) && shown(e)).map((e) => ({ cls: e.className.toString().split(' ')[0], cut: e.scrollHeight > e.clientHeight + 1, mask: mask(e), bar: getComputedStyle(e).scrollbarWidth, marked: e.hasAttribute('data-nomad-cut') }));
  const faded = [p, ...p.querySelectorAll('*')].filter((e) => /gradient/.test(mask(e))).map((e) => e.className.toString().split(' ')[0]);
  const thin = [p, ...p.querySelectorAll('*')].filter((e) => scrolls(e) && getComputedStyle(e).scrollbarWidth === 'thin').map((e) => e.className.toString().split(' ')[0]);
  const view = sc ? sc.getBoundingClientRect() : b;
  const above = (e) => { const r = e.getBoundingClientRect(); return r.bottom <= view.bottom + 1 && r.top >= view.top - 1; };
  const said = (e) => ((e.getAttribute('aria-label') || e.innerText || '').trim().split('\\n')[0] || e.className.toString().split(' ')[0]).slice(0, 24);
  const rowsAbove = [...all('.wz-type-row'), ...all('.wz-type-size'), ...all('.reorg-v2-style-btn'), ...all('.reorg-text-fold-btn'), ...all('.nomad-part'), ...all('.reorg-v2-scope, .wz-front-find, .reorg-v2-icon')]
    .sort((x, y) => x.getBoundingClientRect().top - y.getBoundingClientRect().top).filter(above).map(said);
  const after = (e) => { const c = getComputedStyle(e, '::after').content; return c && c !== 'none' && c !== 'normal' ? c.replace(/^"|"$/g, '') : ''; };
  const chev = (e) => ({ row: said(e), h: Math.round(e.getBoundingClientRect().height), seen: (e.innerText || '').replace(/[^\\u25B6-\\u25BF\\u25B2-\\u25B5\\u203A]/g, ''), after: after(e) });
  const foldRows = [...all('.reorg-text-fold-btn'), ...all('.reorg-v2-style-btn'), ...(document.documentElement.hasAttribute('data-nomad-laid-out') ? all('.nomad-part') : [])].map(chev);
  const help = all('.wz-help, .wz-drawer-note-btn').map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), bw: parseFloat(s.borderTopWidth) || 0, bs: s.borderTopStyle, bc: s.borderTopColor, shadow: s.boxShadow, bg: s.backgroundImage, rad: parseFloat(s.borderTopLeftRadius) || 0, text: (e.textContent || '').trim() }; });
  const grip = (() => { const g = [...document.querySelectorAll('.wz-sliver-grip')].find((x) => x.getBoundingClientRect().width > 0); if (!g) return null; const r = R(g); const s = getComputedStyle(g), a = getComputedStyle(g, '::after'), f = getComputedStyle(g, '::before');
    return { ...r, cx: Math.round(r.x + r.w / 2), ring: [s.backgroundImage, a.backgroundImage, f.backgroundImage].some((v) => /radial-gradient/.test(v || '')) }; })();
  const close = p.querySelector('.nomad-menu-close'); const page = document.querySelector('.mode-page');
  return { open: p.getAttribute('data-open'), floating: document.documentElement.hasAttribute('data-nomad-front-at'), laid: document.documentElement.hasAttribute('data-nomad-laid-out'),
    left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height),
    sc: sc ? { cls: sc.className.toString().split(' ')[0], sh: sc.scrollHeight, ch: sc.clientHeight, mask: mask(sc), bar: getComputedStyle(sc).scrollbarWidth } : null, scs, faded, thin, rowsAbove,
    faces: all('.wz-type-row').map((e) => Math.round(e.getBoundingClientRect().height)), folds: [...all('.reorg-text-fold-btn'), ...(document.documentElement.hasAttribute('data-nomad-laid-out') ? all('.nomad-part') : [])].map((e) => Math.round(e.getBoundingClientRect().height)),
    foldRows, help, grip, close: close && shown(close) ? R(close) : null, page: page ? R(page) : null }; })()`;
const near = (a, b, d) => Math.abs(a - b) <= d;
// PARKED, NOT DELETED (NOMAD N2 mend J, Fable, Dec 21, 9:23 pm, item 1: the native thin bar is not Nomad's; a cut scroller is marked and draws his line, its scrollbar-width auto). As it stood:
//>const told = (s) => s.cut ? /gradient/.test(s.mask) && /24px/.test(s.mask) && s.bar === 'thin' : !/gradient/.test(s.mask) && s.bar !== 'thin';
const told = (s) => s.cut ? /gradient/.test(s.mask) && /24px/.test(s.mask) && s.marked && s.bar === 'auto' : !/gradient/.test(s.mask) && !s.marked && s.bar !== 'thin';
const saysCut = (m) => !!m && m.scs.some((s) => s.cut) && m.scs.every(told);
const truthful = (m) => !!m && m.scs.every(told);
const saysNothing = (m) => !!m && !m.sc && m.faded.length === 0 && m.thin.length === 0;
const thinOnly = (r) => r.seen === '' && /›/.test(r.after);
const bareQ = (q) => q.text === '?' && (q.bw === 0 || q.bs === 'none' || /, 0\)$|transparent/.test(q.bc)) && (q.shadow === 'none' || !q.shadow) && near(q.w, q.h, 1) && q.rad >= q.w / 2 - 1 && /radial-gradient/.test(q.bg);

await withHarness(async (app) => {
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(1100); };
  const rightClick = async (p) => {
    await app.mouseMove(p.x, p.y);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'right', buttons: 2, clickCount: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'right', buttons: 0, clickCount: 1 });
    await sleep(1100); };
  let w = W, h = H;
  const away = async () => { await app.mouseMove(Math.round(w / 2), 40); await sleep(300); };
  const reset = async () => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(700); };
  const highest = (ds) => ds.filter((d) => d.side === 'left').sort((a, b) => a.y - b.y)[0];
  const spot = (sel) => app.evalJs(`(() => { const e = [...document.querySelectorAll(${J(sel)})].filter((x) => x.getBoundingClientRect().width > 0)[0]; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  const ground = async (ys) => {
    const pageLeft = await app.evalJs("Math.round(document.querySelector('.mode-page').getBoundingClientRect().left)");
    for (const y of ys) for (const x of [pageLeft - 260, pageLeft - 330, pageLeft - 200]) {
      const free = await app.evalJs(`(() => { const e = document.elementFromPoint(${x}, ${y}); return !!e && !e.closest('.nomad-door, button, a, .mode-page, .desk-frame-strip, .wz-sliver, .wz-tutor-panel'); })()`);
      if (free) return { x, y };
    }
    return null; };
  const fromDoor = async () => { const d = highest(await app.evalJs(DOORS)); if (d) await press(d); const m = await app.evalJs(MENU()); const fc = await spot('.reorg-v2-fontbox > .wz-type-face'); let list = null; if (fc) { await press(fc); list = await app.evalJs(MENU()); } await reset(); return { door: d, m, list }; };   // list: the same menu with the font list open (Dec 23: it opens on a press)
  const openPanel = async () => {
    if (!(await app.evalJs("!!document.querySelector('[data-tc-fold]')"))) { const sign = await spot('.nomad-here'); if (sign) await press({ x: sign.x - 4, y: sign.y }); await app.mouseMove(40, Math.round(h / 2)); await sleep(600);
      const th = await spot('.wz-reorg-rail .wz-strip-foot .wz-strip-item[data-category="theme"]'); if (th) await press(th); }
    await app.waitFor("!!document.querySelector('[data-tc-fold]')", { label: 'the Themes panel', timeout: 6000 }).catch(() => {});
    if (await app.evalJs("(() => { const f = document.querySelector('[data-tc-fold]'); return !!f && f.getAttribute('aria-expanded') !== 'true'; })()")) { const f = await spot('[data-tc-fold]'); if (f) await press(f); }
    await sleep(500); };
  const flip = async (sel) => { await openPanel(); const s = await spot(sel); if (s) await press(s); return !!s; };
  const laidOpen = async () => { const g = await spot('.wz-sliver-grip'); if (g) await press(g); await away(); await sleep(400); const m = await app.evalJs(MENU()); return { grip: g, m }; };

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
  const a = await fromDoor();
  ok('I0 premise: Nomad by day, a drafted Page, doors on the left', worn[0] === 'nomad' && worn[1] === 'light' && !!a.door && !!a.m && a.m.open === 'true', J({ worn, door: a.door }));
  const gh = await ground([200, 240, 280, 320]);
  let g = null; if (gh) { await rightClick(gh); g = await app.evalJs(MENU()); await reset(); }
  const rd = (await app.evalJs(DOORS)).filter((x) => x.side === 'right').sort((x, y) => x.y - y.y)[0];
  let bk = null; if (rd) { await press(rd); bk = await app.evalJs(MENU('.wz-tutor-panel')); await reset(); }
  console.log('NOTE I 2560 from the highest door: ' + J({ door: a.door, top: a.m && a.m.top, bottom: a.m && a.m.bottom, cut: !!(a.m && a.m.sc), above: a.m && a.m.rowsAbove }));

  // 1366, floating
  w = 1366; h = 768;
  await app.emulateDpr(1, w, h); await sleep(1600); await away();
  const b = await fromDoor();
  console.log('NOTE I 1366 from the highest door: ' + J({ door: b.door, top: b.m && b.m.top, bottom: b.m && b.m.bottom, cut: !!(b.m && b.m.sc), above: b.m && b.m.rowsAbove }));
  ok('I1 a cut menu says so: at 1366 every cut scroller fades its last 24 px and draws the thin bar at rest, every other does neither (and so at 2560, door and ground)', saysCut(b.m) && truthful(a.m) && truthful(g), J({ at1366: b.m && b.m.scs, door2560: a.m && a.m.scs, ground2560: g && g.scs }));
  ok('I2 a menu that fits says nothing: the Back menu from the right side\'s highest door at 2560, nothing cut, nothing faded, no thin bar', !!rd && !!bk && bk.open === 'true' && saysNothing(bk), J({ door: rd, back: bk && { open: bk.open, sc: bk.sc, faded: bk.faded, thin: bk.thin } }));
  const rows = (m, want) => !!m && m.faces.length >= 1 && m.faces.every((x) => near(x, want, 1)) && m.folds.length >= 1 && m.folds.every((x) => near(x, 44, 1));
  // PARKED, NOT DELETED (the Nomad five, Fable, Dec 23, 2:40 pm, item 3: "one row with the face in force, its two small marks and the size. The list opens under it on a press, whole, in the menu's own scroll, with no bar of its own"). As it stood, verbatim:
  //>ok('I3 the faces\' rows are 36 high at 2560 and 32 at 1366; the fold rows stay 44', rows(a.m, 36) && rows(b.m, 32), J({ at2560: a.m && { faces: a.m.faces, folds: a.m.folds }, at1366: b.m && { faces: b.m.faces, folds: b.m.folds } }));
  ok('I3 with the font list open the faces\' rows are 36 high at 2560 and 32 at 1366; the fold rows stay 44; at rest no face stands open', rows(a.list, 36) && rows(b.list, 32) && a.m.faces.length === 0 && b.m.faces.length === 0, J({ at2560: a.list && { faces: a.list.faces, folds: a.list.folds }, at1366: b.list && { faces: b.list.faces, folds: b.list.folds }, atRest: [a.m && a.m.faces.length, b.m && b.m.faces.length] }));

  // laid out (both switches, her presses), 2560 then 1366
  w = W; h = H;
  await app.emulateDpr(1, W, H); await sleep(1600); await away();
  const s1 = await flip(SWITCH); const s2 = await flip(LAID); await reset();
  const c = await laidOpen();
  const lm = c.m;
  const gp = lm && lm.grip;
  ok('I4 laid out at 2560: 380 wide; the handle stands between the menu\'s edge and the page, in its ring, clear of the close', s1 && s2 && !!lm && lm.laid && near(lm.w, 380, 2) && !!gp && gp.x >= lm.right + 2 && !!lm.page && gp.r <= lm.page.x - 2 && gp.ring && (!lm.close || gp.x - lm.close.r >= 24),
    J({ switches: [s1, s2], laid: lm && lm.laid, w: lm && lm.w, right: lm && lm.right, grip: gp, close: lm && lm.close, page: lm && lm.page }));
  const chevA = [...(a.m ? a.m.foldRows : []), ...(lm ? lm.foldRows : [])];
  const helps = [...(a.m ? a.m.help : []), ...(lm ? lm.help : [])];
  await reset();
  w = 1366; h = 768;
  await app.emulateDpr(1, w, h); await sleep(1600); await away();
  const d = await laidOpen();
  const dm = d.m;
  ok('I5 laid out at 1366: 260 wide, clear of the sheet', !!dm && dm.laid && near(dm.w, 260, 2) && !!dm.page && dm.right <= dm.page.x, J({ w: dm && dm.w, right: dm && dm.right, page: dm && dm.page }));
  ok('I6 one chevron on every fold row, the thin one: no filled or small arrow beside it, floating or laid out', chevA.length >= 4 && chevA.every(thinOnly), J({ rows: chevA }));
  ok('I7 the "?" beside a fold is bare, in a circle: no box of another theme\'s', helps.length >= 1 && helps.every(bareQ), J({ help: helps }));
  await reset();
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2-CUT VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2-CUT VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
