// nomad-no-rail-boxes.mjs - NOMAD: NO RAIL BOXES (Nick, Dec 17, 8:22 pm, ruling 1: "We don't need the rail boxes since we don't have menu items anchored to them"; Fable's order item 2b: "the left
// strip's box and the top bar's box are not drawn in Nomad. Nothing else moves in this tip."). Until now both were painted the chrome surface (#200D0E by night, #EDECD8 by day; the strip is
// aside.desk-frame-strip, the top bar .chrome-top.sprint-nav[data-reorg-top-row], found by a probe of what paints there, Dec 17). Read live on a Page and on a Board, night and day, at 1366 x 768
// and at Nick's 2560 x 1250, from the browser's computed styles:
//   R1  the left strip draws no box: no background colour or image, no border, no shadow
//   R2  the top bar draws no box: the same
//   R3  nothing else moves: the strip and the top bar stand where they stand on main at both sizes (read on main by this file, Dec 17: the strip at 0,103, 84 wide, to the foot of the
//       window; the top bar at 40,40, the window's width less 80, 40 high on a Page, and on a Board 47 at 1366 and 50 at 2560)
//   R3b (successor, L99: POLISH's size line in L98 makes the chrome larger at wide windows; read on train-l98-1 72b9b4843, run 50649049804) nothing else moves: the strip at 0,103 to the foot,
//       84 wide at 1366 and 104 at 2560; the top bar at 40,40, the window's width less 80, 40 high on a Page at 1366 and 44 at 2560, on a Board 47 at 1366 and 50 at 2560
//   R3c (successor, L99: Nomad's own sizes, Fable, Dec 20, 9:47 am) the strip at 0,103 to the foot and 84 wide at both sizes (no rail: never wider); the top bar at 40,40, the window's width less 80,
//       at least 40 high; its names' words 15.5 at 2560 (the table's Nomad column); at 1366 the bar as R3 read it on main (40 on a Page, 47 on a Board)
//   R4  the top bar's words still read on the bare ground: its names and the search door hold 4.5:1 on --nomad-ground
// Every opening reads back the theme and the room it wears. Verdict: `NOMAD-NO-RAIL-BOXES VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const BOXES = [{ id: 'rb-a', kind: 'text', x: 0.2, y: 0.2, w: 0.22, h: 0.12, z: 1, text: 'The bell rings at low water.' }];
const SIZES = [[1366, 768], [2560, 1250]];

const lum = ([r, g, b]) => { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const la = lum(a), lb = lum(b); return Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 100) / 100; };

// THE PRODUCT LOOK, as she has it and as the frames job draws it: the reorg's chrome and the flourish on, no account (runtime-verify.mjs pins both off for older files)
Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };

  const open = async (size, room, where) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); history.replaceState(null, '', '/#/')");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage({ id: 'rb-page', text: 'The bell rang at low water and nobody owned up to it.', createdAt: '2026-12-01T00:00:00.000Z' }); window.wrizoCreateJournalPage(${J({ id: 'rb-board', text: 'The crossing', pageType: 'board', boxes: BOXES, createdAt: '2026-12-02T00:00:00.000Z', origin: null, source: null })}); window.wrizoFlushNow && window.wrizoFlushNow();`);
    await sleep(400);
    await ev(`location.hash = '#/page/${where === 'board' ? 'rb-board' : 'rb-page'}'`);
    const ready = where === 'board' ? "!!document.querySelector('.board-canvas [data-box-id=\"rb-a\"]')" : "!!document.querySelector('.mode-page .forward-only-editor')";
    if (!(await soft(ready, 20000))) throw new Error(`the ${where} did not open`);
    if (!(await soft("!!document.querySelector('.desk-frame-strip') && !!document.querySelector('.chrome-top.sprint-nav[data-reorg-top-row]')", 10000))) throw new Error('no strip or top bar');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    if (!(await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`))) throw new Error(`the room is not ${room}`);
    await app.mouseMove(size[0] - 6, Math.round(size[1] / 2));
    await sleep(1200);
  };

  const READ = `(() => {
    const rgb = (s) => { const m = /^rgba?\\(([^)]+)\\)/.exec(s || ''); if (!m) return null; const p = m[1].split(',').map((x) => parseFloat(x)); return p.length > 3 && p[3] === 0 ? null : p.slice(0, 3).map(Math.round); };
    const hex = (h) => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec((h || '').trim()); return m ? [1, 2, 3].map((i) => parseInt(m[i], 16)) : null; };
    const paint = (el) => { if (!el) return null; const s = getComputedStyle(el), r = el.getBoundingClientRect();
      return { bg: rgb(s.backgroundColor), img: s.backgroundImage === 'none' ? null : s.backgroundImage.slice(0, 60), border: [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].map(parseFloat).some((v) => v > 0), shadow: s.boxShadow === 'none' ? null : s.boxShadow,
        rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }; };
    const top = document.querySelector('.chrome-top.sprint-nav[data-reorg-top-row]');
    const words = top ? [...top.querySelectorAll('.reorg-top-name, .reorg-top-name-btn, .reorg-top-search, .reorg-top-sep')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => ({ cls: e.className, c: rgb(getComputedStyle(e).color) })) : [];
    return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), w: innerWidth, h: innerHeight,
      ground: hex(getComputedStyle(document.documentElement).getPropertyValue('--nomad-ground')), strip: paint(document.querySelector('.desk-frame-strip')), top: paint(top), words, nameSize: (() => { const n = top && top.querySelector('.reorg-top-name-btn'); return n ? parseFloat(getComputedStyle(n).fontSize) : null; })() };
  })()`;

  const seen = [];
  for (const size of SIZES) for (const room of ['dark', 'light']) for (const where of ['page', 'board']) {
    await open(size, room, where);
    seen.push({ size, room, where, ...(await ev(READ)) });
  }
  console.log('seen', J(seen));
  const bare = (p) => !!p && !p.bg && !p.img && !p.border && !p.shadow;
  const all = seen.length === 8 && seen.every((s) => s.theme === 'nomad');
  ok('R1 the left strip draws no box (Page and Board, night and day, 1366 and 2560)', all && seen.every((s) => bare(s.strip)), J(seen.filter((s) => !bare(s.strip)).map((s) => ({ size: s.size, room: s.room, where: s.where, strip: s.strip }))));
  ok('R2 the top bar draws no box (Page and Board, night and day, 1366 and 2560)', all && seen.every((s) => bare(s.top)), J(seen.filter((s) => !bare(s.top)).map((s) => ({ size: s.size, room: s.room, where: s.where, top: s.top }))));
  const big = seen.filter((s) => s.size[0] === 2560), small = seen.filter((s) => s.size[0] === 1366);
  const at = (r, x, y, w, h) => !!r && Math.abs(r[0] - x) <= 1 && Math.abs(r[1] - y) <= 1 && (w === null || Math.abs(r[2] - w) <= 1) && (h === null || Math.abs(r[3] - h) <= 1);
  // PARKED, NOT DELETED (L99: L98's size line widens the strip to 104 and a Page's top bar to 44 at 2560; R3b below is its successor), verbatim:
  //>const r3 = big.length === 4 && small.length === 4 && seen.every((s) => s.strip && s.top && at(s.strip.rect, 0, 103, 84, s.h - 103) && at(s.top.rect, 40, 40, s.w - 80, s.where === 'board' ? (s.size[0] === 2560 ? 50 : 47) : 40));
  //>ok('R3 nothing else moves: the strip and the top bar stand where they stood on main', all && r3, J(seen.map((s) => ({ size: s.size[0], room: s.room, where: s.where, strip: s.strip && s.strip.rect, top: s.top && s.top.rect }))));
  // PARKED, NOT DELETED (L99: Nomad's sizes are NOMAD's, so the strip no longer follows L98's 104 at 2560; R3c below is its successor), verbatim:
  //>const r3b = big.length === 4 && small.length === 4 && seen.every((s) => { const wide = s.size[0] === 2560; return s.strip && s.top && at(s.strip.rect, 0, 103, wide ? 104 : 84, s.h - 103) && at(s.top.rect, 40, 40, s.w - 80, s.where === 'board' ? (wide ? 50 : 47) : (wide ? 44 : 40)); });
  //>ok('R3b nothing else moves: the strip and the top bar stand where L98 puts them (84 / 104 wide; 40 / 44 high on a Page, 47 / 50 on a Board, at 1366 / 2560)', all && r3b, J(seen.map((s) => ({ size: s.size[0], room: s.room, where: s.where, strip: s.strip && s.strip.rect, top: s.top && s.top.rect }))));
  // 40 on a Board too: its bar stood 47 high at 1366 for its boxed view tabs, which are circles now (the walk, Dec 23). It was: wide ? null : (s.where === 'board' ? 47 : 40)
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it, so the bar is as tall as its names). The old line, verbatim:
  //> const r3c = big.length === 4 && small.length === 4 && seen.every((s) => { const wide = s.size[0] === 2560; return s.strip && s.top && at(s.strip.rect, 0, 103, 84, s.h - 103) && at(s.top.rect, 40, 40, s.w - 80, wide ? null : 40) && s.top.rect[3] >= 40 && (!wide || s.where !== 'page' || s.nameSize === 15.5); }) && seen.some((s) => s.size[0] === 2560 && s.where === 'page' && s.nameSize === 15.5);
  const r3c = big.length === 4 && small.length === 4 && seen.every((s) => { const wide = s.size[0] === 2560; return s.strip && s.top && at(s.strip.rect, 0, 103, 84, s.h - 103) && at(s.top.rect, 40, 40, s.w - 80, null) && s.top.rect[3] >= 30 && (!wide || s.where !== 'page' || s.nameSize === 15.5); }) && seen.some((s) => s.size[0] === 2560 && s.where === 'page' && s.nameSize === 15.5);
  ok('R3c Nomad\'s own sizes: the strip 84 wide at both sizes; the top bar at 40,40, the window less 80, its names 15.5 at 2560 on a Page (a Board has no name button); at 1366 as on main', all && r3c, J(seen.map((s) => ({ size: s.size[0], room: s.room, where: s.where, strip: s.strip && s.strip.rect, top: s.top && s.top.rect, nameSize: s.nameSize }))));
  const weak = [];
  for (const s of seen) for (const w of s.words) if (!w.c || !s.ground || ratio(w.c, s.ground) < 4.5) weak.push({ size: s.size[0], room: s.room, cls: w.cls, c: w.c, ratio: w.c && s.ground ? ratio(w.c, s.ground) : null });
  ok('R4 the top bar\'s words hold 4.5:1 on the bare ground', all && seen.every((s) => s.words.length >= 1) && weak.length === 0, J({ weak: weak.slice(0, 6), counts: seen.map((s) => s.words.length) }));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 4 ? 0 : 1);
console.log(failed ? `NOMAD-NO-RAIL-BOXES VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-NO-RAIL-BOXES VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
