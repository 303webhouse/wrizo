// nomad-n2-height.mjs - N2's MENDS, PART H (Fable, Dec 21, 11:46 am, NOMAD's four things before N2 is named; picture 04a):
//   1 "The menu is as tall as what it holds, up to the room ... It scrolls inside itself only when it is taller than the room (Nick's ruling 4), and no scrollbar is drawn at rest."
//   2 "Size is a row with its word ('Size', the stepper at the right), as 04a; and the three fold rows stand under it without scrolling at 2560."
//   3 "The two scope buttons under Font, the search and the Actions row: each is one of his glyphs at 20 or a word in a capsule. No small icon from another theme stays in a Nomad menu."
//   4 "The point and the menu touch. A menu that opens upward ends at its point; one that opens downward starts at it (the rule: a point above the window's middle opens down, below it up)."
// Nomad by day at 2560 x 1250, a drafted Page; every press real, read from what is on screen:
//   H0  premise: Nomad by day, a drafted Page, doors on the left
//   H1  from the left side's highest door the Front menu opens by the rule (above the window's middle down, below it up) and touches the door's ring (its edge within 2 px of the ring's edge)
//   H2  a right-click on the bare ground high on the left opens the menu downward from that point; one low on the left opens it upward to that point (its edge 10 px from her click, 2 either way)
//   H3  from the high ground point, where the room is deep, the menu is as tall as what it holds: nothing to scroll, and it stops well short of the room
//   H4  no scrollbar drawn at rest: the menu's body and the font list take no width for one
//   H5  Size is a row with its word: 44 high, "Size" at its left, the stepper at its right
//   H6  from the highest door at 2560, Font open: four or more faces, the Size row, the Paragraph row and the fold rows all stand inside the menu without scrolling
//   H7  no small icon from another theme: the scope buttons, the search and the Actions row each show a word in a capsule (no drawing of theirs shown)
//   H8  1366 x 768: from the left side's highest door, the Front menu shows at least one face without scrolling
// Run: node scripts/harness/nomad-n2-height.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-height';
const EXPECTED = 9;
const W = 2560, H = 1250;
const DOORS = "[...document.querySelectorAll('.nomad-door')].map((d) => { const b = d.getBoundingClientRect(); const a = getComputedStyle(d, '::after'); return { side: d.getAttribute('data-side'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), ring: Math.round(b.height / 2 - (parseFloat(a.top) || 0)) }; }).filter((d) => d.x > 0)";
const MENU = `(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p) return null; const b = p.getBoundingClientRect(); const body = p.querySelector('.wz-sliver-body'); const bb = body ? body.getBoundingClientRect() : null;
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden]:not(.wz-type-list-inline)') ? { x: Math.round(r.left), y: Math.round(r.top), b: Math.round(r.bottom), r: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) } : null; };
  const all = (s) => [...p.querySelectorAll(s)].map(box).filter(Boolean);
  const list = p.querySelector('.wz-type-list-inline');
  const size = p.querySelector('.wz-type-size'); const sb = size ? getComputedStyle(size, '::before') : null; const steps = size ? [...size.querySelectorAll('.wz-type-step')].map(box) : [];
  const word = (e) => { const s = getComputedStyle(e), m = getComputedStyle(e, '::before'), r = e.getBoundingClientRect(); const svg = [...e.querySelectorAll('svg')].some((g) => { const q = g.getBoundingClientRect(), t = getComputedStyle(g); return q.width > 0 && t.display !== 'none' && t.visibility !== 'hidden'; });
    const said = (m.content && m.content !== 'none' && m.content !== 'normal' ? m.content.replace(/^"|"$/g, '') : '') || (e.textContent || '').trim(); return { kind: e.className.split(' ').pop(), w: Math.round(r.width), h: Math.round(r.height), r: parseFloat(s.borderTopLeftRadius) || 0, svg, name: e.getAttribute('aria-label') || e.getAttribute('title') || '', said: said.slice(0, 30), fs: parseFloat(m.fontSize) || parseFloat(s.fontSize) }; };
  const smalls = [...p.querySelectorAll('.reorg-v2-scope, .wz-front-find, .reorg-v2-icon')].filter((e) => e.getBoundingClientRect().width > 0).map(word);
  return { open: p.getAttribute('data-open'), at: document.documentElement.getAttribute('data-nomad-front-at'), top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), h: Math.round(b.height), vh: innerHeight,
    room: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nomad-front-max')) || 0,
    body: bb ? { y: Math.round(bb.top), b: Math.round(bb.bottom), sh: body.scrollHeight, ch: body.clientHeight, st: body.scrollTop, bar: body.offsetWidth - body.clientWidth } : null,
    list: list && list.getBoundingClientRect().height > 0 ? { bar: list.offsetWidth - list.clientWidth, h: Math.round(list.getBoundingClientRect().height) } : null,
    // mend I: the menu's own scrollers (overflow auto or scroll), each with its bar's width and whether it is cut; and the first one's view, which is where the cut is
    scs: [p, ...p.querySelectorAll('*')].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.clientHeight > 40 && e.getBoundingClientRect().height > 0).map((e) => ({ cls: e.className.toString().split(' ')[0], cut: e.scrollHeight > e.clientHeight + 1, bar: e.offsetWidth - e.clientWidth })),
    view: (() => { const v = [p, ...p.querySelectorAll('*')].find((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.clientHeight > 40 && e.getBoundingClientRect().height > 0); const r = (v || p).getBoundingClientRect(); return { y: Math.round(r.top), b: Math.round(r.bottom), st: v ? v.scrollTop : 0 }; })(),
    face: box(p.querySelector('.reorg-v2-fontbox > .wz-type-face')), faces: all('.wz-type-row'), size: box(size), sizeWord: sb ? sb.content : null, steps, para: all('.reorg-v2-style-btn'), folds: all('.reorg-text-fold-btn'), smalls }; })()`;
const near = (a, b, d) => Math.abs(a - b) <= d;
const inside = (x, body) => !!x && !!body && x.y >= body.y - 1 && x.b <= body.b + 1;

await withHarness(async (app) => {
  const click = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(1100); };
  const rightClick = async (p) => {
    await app.mouseMove(p.x, p.y);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'right', buttons: 2, clickCount: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'right', buttons: 0, clickCount: 1 });
    await sleep(1100); };
  const away = async (w = W) => { await app.mouseMove(Math.round(w / 2), 40); await sleep(300); };
  const reset = async (w = W) => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(w); await sleep(700); };
  const highest = (ds) => ds.filter((d) => d.side === 'left').sort((a, b) => a.y - b.y)[0];
  const ground = async (ys) => {
    const pageLeft = await app.evalJs("Math.round(document.querySelector('.mode-page').getBoundingClientRect().left)");
    for (const y of ys) for (const x of [pageLeft - 260, pageLeft - 330, pageLeft - 200]) {
      const free = await app.evalJs(`(() => { const e = document.elementFromPoint(${x}, ${y}); return !!e && !e.closest('.nomad-door, button, a, .mode-page, .desk-frame-strip, .wz-sliver, .wz-tutor-panel'); })()`);
      if (free) return { x, y };
    }
    return null; };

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
  const doors = await app.evalJs(DOORS);
  const hl = highest(doors);
  ok('H0 premise: Nomad by day, a drafted Page, doors on the left', worn[0] === 'nomad' && worn[1] === 'light' && !!hl, J({ worn, hl }));

  // H1, H4, H5, H6, H7: from the highest left door
  if (hl) await click(hl);
  const m1 = await app.evalJs(MENU);
  await reset();
  const down1 = !!hl && hl.y < H / 2;
  const touch1 = !!m1 && !!hl && (down1 ? m1.at === 'high' && near(m1.top, hl.y + hl.ring, 2) : m1.at === 'low' && near(m1.bottom, hl.y - hl.ring, 2));
  // PARKED, NOT DELETED (NOMAD N2 mend J, Fable, Dec 21, 9:23 pm, item 3: holding more than fits above or below the door, the menu opens beside it). As it stood:
  //>ok('H1 from the highest door the menu opens by the window\'s middle and touches the door\'s ring', !!m1 && m1.open === 'true' && touch1, J({ door: hl, down: down1, menu: m1 && { at: m1.at, top: m1.top, bottom: m1.bottom } }));
  const beside1 = !!m1 && !!hl && m1.at === 'beside' && (near(m1.left, hl.x + hl.ring, 2) || near(m1.right, hl.x - hl.ring, 2)) && m1.top <= hl.y && m1.bottom >= hl.y;
  ok('H1 from the highest door the menu opens by the window\'s middle and touches the door\'s ring, or, holding more than fits either way, stands beside it at the ring (mend J)', !!m1 && m1.open === 'true' && (touch1 || beside1), J({ door: hl, down: down1, menu: m1 && { at: m1.at, top: m1.top, bottom: m1.bottom, left: m1.left, right: m1.right } }));

  // H2, H3: the ground, high and low
  const gh = await ground([200, 240, 280, 320]);
  let m2 = null; if (gh) { await rightClick(gh); m2 = await app.evalJs(MENU); await reset(); }
  const gl = await ground([H - 200, H - 240, H - 280, H - 320]);
  let m3 = null; if (gl) { await rightClick(gl); m3 = await app.evalJs(MENU); await reset(); }
  ok('H2 a right-click high on the ground opens the menu down from it; one low opens it up to it (10 px from her click)', !!m2 && m2.at === 'high' && near(m2.top - gh.y, 10, 2) && !!m3 && m3.at === 'low' && near(gl.y - m3.bottom, 10, 2),
    J({ high: gh, m2: m2 && { at: m2.at, top: m2.top }, low: gl, m3: m3 && { at: m3.at, bottom: m3.bottom } }));
  ok('H3 where the room is deep the menu is as tall as what it holds: nothing to scroll, well short of the room', !!m2 && !!m2.body && m2.body.sh <= m2.body.ch + 1 && m2.room > 0 && m2.h <= m2.room - 40, J({ h: m2 && m2.h, room: m2 && m2.room, body: m2 && m2.body }));

  // PARKED, NOT DELETED (mend I, Fable Dec 21 3:48 pm: 'No scrollbar at rest' was for a menu that fits; a cut one draws the thin bar):
  //>ok('H4 no scrollbar drawn at rest: the menu\'s body and the font list take no width for one', !!m1 && !!m1.body && m1.body.bar === 0 && (!m1.list || m1.list.bar === 0) && !!m2 && !!m2.body && m2.body.bar === 0, J({ body: m1 && m1.body, list: m1 && m1.list }));
  ok('H4 no scrollbar drawn at rest where the menu fits: every scroller in it that is not cut takes no width for a bar', !!m1 && m1.scs.length >= 1 && m1.scs.every((s) => s.cut || s.bar === 0) && !!m2 && m2.scs.every((s) => s.cut || s.bar === 0), J({ door: m1 && m1.scs, ground: m2 && m2.scs }));
  const st = m1 ? m1.steps.filter(Boolean) : [];
  // PARKED, NOT DELETED (the Nomad five, Fable, Dec 23, 2:40 pm, item 3: "one row with the face in force, its two small marks and the size. The list opens under it on a press, whole, in the menu's own scroll, with no bar of its own"). As it stood, verbatim:
  //>ok('H5 Size is a row with its word: 44 high, "Size" at its left, the stepper at its right', !!m1 && !!m1.size && m1.size.h >= 44 && /Size/.test(m1.sizeWord || '') && st.length === 2 && st[0].x > m1.size.x + 40 && near(st[1].r, m1.size.r, 6), J({ size: m1 && m1.size, word: m1 && m1.sizeWord, steps: st }));
  const mid = (x) => (x.y + x.b) / 2;
  ok('H5 at 2560 the size stands at the end of the font\'s own row: 44 high, no word before it, the stepper whole', !!m1 && !!m1.size && !!m1.face && m1.size.h >= 44 && !/Size/.test(m1.sizeWord || '') && Math.abs(mid(m1.size) - mid(m1.face)) <= 4 && m1.size.x >= m1.face.r && st.length === 2 && near(st[1].r, m1.size.r, 6), J({ face: m1 && m1.face, size: m1 && m1.size, word: m1 && m1.sizeWord, steps: st }));
  const under = m1 ? [...m1.faces.slice(0, 4), m1.size, ...m1.para, ...m1.folds] : [];
  // PARKED, NOT DELETED (mend I: it measured inside .wz-sliver-body, which is never clipped (the menu scrolls in .wz-drawer-body), so it passed on a cut menu; Fable's 3:48 pm item 1 takes the cut as it is, said):
  //>ok('H6 from the highest door at 2560, Font open: four faces, Size, Paragraph and the fold rows all stand inside the menu without scrolling', !!m1 && m1.faces.length >= 4 && m1.para.length >= 1 && m1.folds.length >= 1 && under.every((x) => inside(x, m1.body)) && m1.body.st === 0,
  //>  J({ body: m1 && m1.body, faces: m1 && m1.faces.map((x) => [x.y, x.b]), size: m1 && m1.size, para: m1 && m1.para, folds: m1 && m1.folds }));
  // PARKED, NOT DELETED (the Nomad five, Fable, Dec 23, 2:40 pm, item 3: "one row with the face in force, its two small marks and the size. The list opens under it on a press, whole, in the menu's own scroll, with no bar of its own"). As it stood, verbatim:
  //>const seenTop = m1 ? [...m1.faces.slice(0, 4), m1.size].filter(Boolean) : [];
  //>ok('H6 from the highest door at 2560, Font open: four faces and the Size row stand above the cut (inside the menu\'s own scroller\'s view); whatever does not stand above it is in a scroller marked cut', !!m1 && m1.faces.length >= 4 && seenTop.length === 5 && seenTop.every((x) => inside(x, m1.view)) && m1.view.st === 0 && ([...m1.para, ...m1.folds].every((x) => inside(x, m1.view)) || m1.scs.some((s) => s.cut)),
  //>J({ view: m1 && m1.view, scs: m1 && m1.scs, faces: m1 && m1.faces.map((x) => [x.y, x.b]), size: m1 && m1.size, para: m1 && m1.para, folds: m1 && m1.folds }));
  ok('H6 from the highest door at 2560: the font\'s row with its size stands above the cut and no list is open; whatever does not stand above it is in a scroller marked cut', !!m1 && !!m1.face && !!m1.size && m1.faces.length === 0 && inside(m1.face, m1.view) && inside(m1.size, m1.view) && m1.view.st === 0 && m1.para.length >= 1 && ([...m1.para, ...m1.folds].every((x) => inside(x, m1.view)) || m1.scs.some((s) => s.cut)),
    J({ view: m1 && m1.view, scs: m1 && m1.scs, face: m1 && m1.face, faces: m1 && m1.faces.length, size: m1 && m1.size, para: m1 && m1.para, folds: m1 && m1.folds }));
  const sm = m1 ? m1.smalls : [];
  // PARKED, NOT DELETED (the Nomad five, Fable, Dec 23, 2:40 pm, item 3: "one row with the face in force, its two small marks and the size. The list opens under it on a press, whole, in the menu's own scroll, with no bar of its own"). As it stood, verbatim:
  //>ok('H7 no small icon from another theme: the scope buttons, the search and the Actions row each show a word in a capsule', sm.length >= 4 && sm.every((x) => !x.svg && x.said.length > 1 && x.h >= 30 && x.h <= 46 && x.w > x.h && x.r >= x.h / 2 - 1), J({ smalls: sm }));
  const marks = sm.filter((x) => /reorg-v2-scope/.test(x.kind)), words7 = sm.filter((x) => !/reorg-v2-scope/.test(x.kind));
  ok('H7 the two scope marks are 32 circles, each its drawing with a name; the search and the Actions row each show a word in a capsule', marks.length === 2 && marks.every((x) => x.svg && x.name.length > 1 && near(x.w, 32, 1) && near(x.h, 32, 1) && x.r >= x.w / 2 - 1) && words7.length >= 2 && words7.every((x) => !x.svg && x.said.length > 1 && x.h >= 30 && x.h <= 46 && x.w > x.h && x.r >= x.h / 2 - 1), J({ marks, words: words7 }));

  // H8: 1366
  await app.emulateDpr(1, 1366, 768);
  await sleep(1600);
  await away(1366);
  const d8 = await app.evalJs(DOORS);
  const h8 = highest(d8);
  if (h8) await click(h8);
  const m8 = await app.evalJs(MENU);
  await reset(1366);
  console.log('NOTE H 1366 numbers: ' + J({ door: h8, menu: m8 && { at: m8.at, top: m8.top, bottom: m8.bottom, h: m8.h, room: m8.room, body: m8.body, faces: m8.faces.length } }));
  // PARKED, NOT DELETED (the Nomad five, Fable, Dec 23, 2:40 pm, item 3: "one row with the face in force, its two small marks and the size. The list opens under it on a press, whole, in the menu's own scroll, with no bar of its own"). As it stood, verbatim:
  //>ok('H8 1366: from the highest door the Front menu shows at least one face without scrolling', !!m8 && m8.open === 'true' && !!m8.body && m8.faces.some((x) => inside(x, m8.body)), J({ door: h8, menu: m8 && { at: m8.at, top: m8.top, bottom: m8.bottom, body: m8.body }, faces: m8 && m8.faces.map((x) => [x.y, x.b]) }));
  ok('H8 1366: from the highest door the Front menu shows the face she has and, under it, the Size row with its word, without scrolling', !!m8 && m8.open === 'true' && !!m8.view && !!m8.face && !!m8.size && inside(m8.face, m8.view) && inside(m8.size, m8.view) && /Size/.test(m8.sizeWord || '') && mid(m8.size) - mid(m8.face) >= 30 && m8.faces.length === 0, J({ door: h8, menu: m8 && { at: m8.at, top: m8.top, bottom: m8.bottom, view: m8.view }, face: m8 && m8.face, size: m8 && m8.size, word: m8 && m8.sizeWord }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2-HEIGHT VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2-HEIGHT VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
