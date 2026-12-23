// nomad-script-page.mjs - A SCREENPLAY IN NOMAD IS A PAGE (Fable, Dec 22, 8:58 pm: "A screenplay in Nomad has none of round 2 ... so there are no points and the old menus stand at both sides. A screenplay is a Page: it gets
// them like any other"; "On a screenplay the line she is writing wears a box ... Her words never wear one"). A script's paper is .script-sheet, not .mode-page. Read off the screen, night and day, at 2560 x 1250 and 1366 x 768,
// on a script of three sheets:
//   K1  points of light stand in both margins, clear of the paper, and neither edge handle shows
//   K2  a press on a point opens its menu there, the Front from the left and the Back from the right, inside the window and off the paper where the margin has the room; Esc folds it
//   K3  the line she is writing wears no box while she types, and what she types lands
//   once: K4 the script scrolled to its last sheet: the points stay where they are; K5 Ctrl+[ and a right-click on the ground open the Front menu; K6 a Page of prose has its points as before; K7 Machina's script keeps its two handles
//         K8 with the menus laid out, no ring runs through the word Notes in the Back menu: a chosen word wears a capsule (Fable, Dec 22, 8:58 pm); K10 any tab that is a word is a capsule, never ringed, in the small menu and laid out (Fable, Dec 22, 10:13 pm: "NAMES in the Front menu has the ring through its letters ... so will FIGURES"): read on a tab Nomad has no glyph for;
//         K9 a script's scroll bar is unseen at rest and shows while she scrolls, as a Page's
// Run: node scripts/harness/nomad-script-page.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1100)}]`}`); };
const J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const SIZES = [[2560, 1250], [1366, 768]], ROOMS = ['dark', 'light'], EXPECTED = 3 * SIZES.length * ROOMS.length + 7;
const SCENE = (i) => ({ id: `s${i}`, heading: { id: `s${i}`, t: 'scene', text: `INT. HARBOUR OFFICE ${i} - NIGHT` }, body: [{ id: `a${i}`, t: 'action', text: 'Rain on the skylight. MARA counts the hulls twice, and the second count comes to one more than the first.' }, { id: `c${i}`, t: 'character', text: 'MARA' }, { id: `d${i}`, t: 'dialogue', text: 'Nobody rang it.' }] });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (p, button = 'left') => { await app.mouseMove(p.x, p.y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button, buttons: type === 'mouseReleased' ? 0 : button === 'right' ? 2 : 1, clickCount: 1, pointerType: 'mouse' }); await sleep(900); };
  const key = async (k, code, vk, modifiers = 0) => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, modifiers }); await sleep(500); };
  const up = async () => { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000); };
  const open = async (id, room, size, theme = 'nomad') => {
    await app.emulateDpr(1, size[0], size[1]);
    await ev(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/#/page/${id}'); null`); await app.reload(); await up();
    if (theme === 'nomad') { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`); }
    const there = await soft(id === 'sp-1' ? "!!document.querySelector('.script-sheet')" : "!!document.querySelector('.forward-only-editor')", 20000); await soft("document.fonts.status === 'loaded'"); await app.mouseMove(size[0] / 2, 4); await sleep(2600);
    return there;
  };
  const READ = `(() => { const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
    const paper = document.querySelector('.script-sheet') ?? document.querySelector('.mode-page');
    return { vw: innerWidth, vh: innerHeight, sheets: document.querySelectorAll('.script-sheet').length, paper: paper && R(paper), doors: [...document.querySelectorAll('.nomad-door')].map((e) => { const r = R(e); return { side: e.dataset.side, x: Math.round((r.l + r.r) / 2), y: Math.round((r.t + r.b) / 2) }; }), grips: ['.wz-sliver-grip', '.wz-tutor-grip'].map((q) => [...document.querySelectorAll(q)].some(vis)),
      menus: ['.wz-sliver-panel', '.wz-tutor-panel'].map((q) => { const e = [...document.querySelectorAll(q)].find((x) => x.getAttribute('data-open') === 'true' && vis(x)); return e ? R(e) : null; }) }; })()`;
  const read = () => ev(READ), inside = (o, s) => !!o && o.l >= -1 && o.r <= s.vw + 1 && o.t >= -1 && o.b <= s.vh + 1 && o.w >= 200;

  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad-doors-named', '1'); history.replaceState(null, '', '/#/'); null");
  await app.reload(); await up();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams, before the seed', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage({ id: 'sp-1', text: '', createdAt: ${J(AT)}, origin: 'loose', source: 'page', pageType: 'script', script: ${J({ v: 1, scenes: Array.from({ length: 26 }, (_, i) => SCENE(i + 1)) })} });
    window.wrizoCreateJournalPage({ id: 'sp-page', text: 'The harbour was quiet when she arrived.', createdAt: ${J(AT)}, origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
  await sleep(400);

  for (const size of SIZES) for (const room of ROOMS) {
    const tag = ` [${room === 'dark' ? 'night' : 'day'}, ${size[0]}]`, there = await open('sp-1', room, size), s = await read();
    const off = (d) => (d.side === 'left' ? d.x < s.paper.l - 8 : d.x > s.paper.r + 8);
    ok(`K1 points in both margins, clear of the paper, and no handle${tag}`, there && s.sheets >= 3 && ['left', 'right'].every((x) => s.doors.some((d) => d.side === x)) && s.doors.every(off) && s.grips.every((g) => !g), { there, sheets: s.sheets, paper: s.paper, doors: s.doors.length, grips: s.grips });
    const got = {};
    for (const [side, i] of [['left', 0], ['right', 1]]) {
      const d = s.doors.filter((x) => x.side === side).sort((a, b) => a.y - b.y)[0]; if (!d) { got[side] = 'no point'; continue; }
      await press(d); const o = (await read()).menus[i], room4 = side === 'left' ? s.paper.l : s.vw - s.paper.r;
      got[side] = { inside: inside(o, s), off: !!o && (room4 < o.w + 24 || (side === 'left' ? o.r <= s.paper.l + 1 : o.l >= s.paper.r - 1)), box: o && [o.l, o.t, o.r, o.b].map(Math.round) };
      await key('Escape', 'Escape', 27); got[side].shut = !(await read()).menus[i];
    }
    ok(`K2 a point opens its menu, inside the window and off the paper; Esc folds it${tag}`, ['left', 'right'].every((x) => got[x].inside && got[x].off && got[x].shut), got);
    const at = await ev("(() => { const e = document.querySelector('.script-el-active') ?? document.querySelector('.script-sheet [class*=script-el]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + 40), y: Math.round(r.top + r.height / 2) }; })()");
    if (at) await press(at); await app.cdp('Input.insertText', { text: ' zq' }); await sleep(400);
    const line = await ev("(() => { const e = document.querySelector('.script-el-active'); if (!e) return null; const s = getComputedStyle(e); return { on: document.activeElement === e, ring: e.matches(':focus-visible'), line: s.outlineStyle, typed: e.textContent.includes('zq') }; })()");
    ok(`K3 the line she is writing wears no box, and her words land${tag}`, !!line && line.on && line.ring && line.line === 'none' && line.typed, { at, line });
  }
  const N = [2560, 1250];
  await open('sp-1', 'dark', N); const a = await read();
  await ev("(() => { const c = document.querySelector('.script-sheet').closest('.desk-frame-scroll-cap'); c.scrollTop = c.scrollHeight; return c.scrollTop; })()"); await sleep(2600); const b = await read();
  ok('K4 scrolled to the last sheet, the points stay where they are', a.doors.length > 1 && b.paper.t < a.paper.t - 200 && J(a.doors) === J(b.doors), { was: a.doors.length, now: b.doors.length, from: a.paper.t, to: b.paper.t });
  await key('[', 'BracketLeft', 219, 2); const k = inside((await read()).menus[0], b); await key('Escape', 'Escape', 27);
  const bare = { x: Math.round(b.paper.l / 2), y: 300 }, near = b.doors.some((d) => Math.hypot(d.x - bare.x, d.y - bare.y) < 40); await press(near ? { x: bare.x + 60, y: bare.y + 60 } : bare, 'right'); const c = inside((await read()).menus[0], b); await key('Escape', 'Escape', 27);
  ok('K5 Ctrl+[ and a right-click on the ground open the Front menu', k && c, { key: k, ground: c });
  await open('sp-page', 'dark', N); const p = await read();
  ok('K6 a Page of prose has its points as before', p.sheets === 0 && ['left', 'right'].every((x) => p.doors.some((d) => d.side === x)) && p.doors.every((d) => (d.side === 'left' ? d.x < p.paper.l : d.x > p.paper.r)) && p.grips.every((g) => !g), { doors: p.doors.length, grips: p.grips });
  await open('sp-1', 'light', N); await sleep(1200);
  const bar = () => ev("(() => { const c = document.querySelector('.desk-frame-stage--screenplay .desk-frame-scroll-cap'); if (!c) return null; return { thumb: getComputedStyle(c).getPropertyValue('--wz-sb-thumb').trim(), on: c.getAttribute('data-arbor2-sb') }; })()"), still = await bar();
  await app.mouseMove(1280, 600); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 1280, y: 600, deltaX: 0, deltaY: 240, pointerType: 'mouse' }); await sleep(250); const moving = await bar(); await sleep(1800); const after = await bar();
  ok('K9 the scroll bar is unseen at rest and shows while she scrolls', !!still && still.thumb === 'transparent' && !still.on && moving.on === 'on' && moving.thumb !== 'transparent' && after.thumb === 'transparent', { still, moving, after });
  await ev("document.documentElement.setAttribute('data-nomad-laid-out', ''); null"); await key(']', 'BracketRight', 221, 2); await sleep(500);
  await ev("document.querySelector('#wz-tutor-tab-links')?.click(); null"); await sleep(500);
  const w = await ev("(() => { const e = document.querySelector('.wz-tutor-panel[data-open=\"true\"] #wz-tutor-tab-links'); if (!e) return null; const a = getComputedStyle(e, '::after'), s = getComputedStyle(e); return { on: e.getAttribute('aria-selected'), ring: a.content !== 'none' && a.display !== 'none' && parseFloat(a.width) > 8, round: parseFloat(s.borderTopLeftRadius) >= e.offsetHeight / 2 - 1, line: s.borderTopColor }; })()");
  ok('K8 laid out, the word Notes wears a capsule and no ring runs through it', !!w && w.on === 'true' && !w.ring && w.round && w.line === 'rgb(166, 83, 0)', w);
  await ev("document.documentElement.removeAttribute('data-nomad-laid-out'); null");
  // the Names tab is TUTOR-B's and may not be in this tree: the middle tab is given its id, so it is what a new word tab will be to the sheets
  const worn = () => ev("(() => { const e = document.querySelector('.wz-sliver-panel[data-open=\"true\"] #wz-sliver-tab-names'); if (!e) return null; const a = getComputedStyle(e, '::after'), s = getComputedStyle(e), r = e.getBoundingClientRect(); return { ring: a.content !== 'none' && a.display !== 'none' && parseFloat(a.width) > 8, round: parseFloat(s.borderTopLeftRadius) >= e.offsetHeight / 2 - 1, w: Math.round(r.width), fits: e.scrollWidth <= e.clientWidth + 1, size: parseFloat(s.fontSize) }; })()"), RENAME = "(() => { const e = document.querySelector('#wz-sliver-tab-ink, #wz-sliver-tab-parts'); if (!e) return false; e.id = 'wz-sliver-tab-names'; e.textContent = 'Names'; return true; })()";
  await open('sp-1', 'dark', N); await key('[', 'BracketLeft', 219, 2); await sleep(500); const named = await ev(RENAME); await sleep(300); const small = await worn(); await key('Escape', 'Escape', 27);
  await open('sp-1', 'dark', N); await ev("document.documentElement.setAttribute('data-nomad-laid-out', ''); null"); await key('[', 'BracketLeft', 219, 2); await sleep(500); await ev(RENAME); await sleep(300); const laid = await worn(); await ev("document.documentElement.removeAttribute('data-nomad-laid-out'); null");
  ok('K10 a tab that is a word is a capsule and never ringed, small and laid out', named && [small, laid].every((x) => !!x && !x.ring && x.round && x.w > 50 && x.fits && x.size >= 12), { named, small, laid });
  await open('sp-1', 'dark', N, 'machina'); const m = await read();
  ok("K7 Machina's script keeps its two handles and has no points", m.sheets >= 3 && m.doors.length === 0 && m.grips.every(Boolean), { sheets: m.sheets, doors: m.doors.length, grips: m.grips });
});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== EXPECTED ? `\nNOMAD-SCRIPT-PAGE VERIFY: FAIL - ${failed} of ${checks.length} failed (${EXPECTED} expected)` : `\nNOMAD-SCRIPT-PAGE VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== EXPECTED ? 1 : 0);
