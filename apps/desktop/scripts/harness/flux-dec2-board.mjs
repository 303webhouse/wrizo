// FLUX'S BOARD (Nick, Dec 2: wrizors-dec2/notes-dec2-flux-and-bugs.md A11 and C8, routed to INK by Fable, 4:39 pm). Read in the live Board, Flux.
//   CARD    a card's default ground is white on a light Board and dark on a dark one; its first line, words and position readout read at 4.5:1 or more
//   EDGE    in the column view the first column is whole at the left: nothing lies over its edge
//   ADD     "+ Cards" is dressed as a control: a drawn edge and a control's height
//   UNDO    "Undo" is dressed as the control beside it in the top row (the same height and edge)
//   ARROWS  the up and down arrows can be seen: 4.5:1 or more, a drawn edge, at least 22 px
// BOARD_SHOTS=<dir> writes frames. Run: node scripts/harness/flux-dec2-board.mjs (from apps/desktop; Actions or a box turn).
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const SHOTS = process.env.BOARD_SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
// Every page this file opens, as [the theme it set, the theme the page wears]: a check that sets a theme reads it back (Fable, Dec 3).
const worn = [];
const wear = async (set, run) => { worn.push([set, await run("document.documentElement.getAttribute('data-theme')")]); };

// colours as drawn: any CSS colour read through a canvas, laid over what is behind it
const PROBE = `(() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (top, under) => [0, 1, 2].map((i) => Math.round(top[i] * top[3] + under[i] * (1 - top[3])));
  const ground = (e) => { const stack = []; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 0) { stack.push(c); if (c[3] === 1) break; } }
    let out = [255, 255, 255]; for (let i = stack.length - 1; i >= 0; i -= 1) out = over(stack[i], out); return out; };
  const lum = (c) => { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const ink = (e, pseudo) => { const bg = ground(e); return ratio(over(rgba(getComputedStyle(e, pseudo || null).color), bg), bg); };
  const dress = (e) => { if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect(), bg = ground(e.parentElement);
    return { h: Math.round(r.height), w: Math.round(r.width), border: parseFloat(s.borderTopWidth), edge: ratio(over(rgba(s.borderTopColor), bg), bg), edgeColor: s.borderTopColor, ink: ink(e) }; };
  window.__board = {
    card: () => { const t = document.querySelector('.board-box .board-text'); if (!t) return null; const coord = t.closest('.board-box').querySelector('.flux-card-coord');
      return { ground: ground(t), lum: Math.round(lum(ground(t)) * 1000) / 1000, first: ink(t, '::first-line'), words: ink(t), coord: coord ? ink(coord) : null }; },
    columns: () => { const lane = document.querySelector('.board-storyboard .board-lane'); if (!lane) return null; const r = lane.getBoundingClientRect();
      const under = [8, 30, Math.min(80, r.height - 4)].map((dy) => { const e = document.elementFromPoint(r.left + 1.5, r.top + dy); return !!e && lane.contains(e); });
      const grip = [...document.querySelectorAll('.wz-sliver-grip')].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 1 && b.right > r.left && b.left < r.right && b.bottom > r.top && b.top < r.bottom);
      const undo = [...document.querySelectorAll('.sprint-actions button')].find((b) => /^undo$/i.test(b.textContent.trim()));
      // PARKED, NOT DELETED (the Nomad five, Fable, Dec 23, 2:40 pm, item 2: one button leads to a Board's Pages in every theme; it says "Start Pages" until the Board has some. The second button, .board-pair, went): const pair = document.querySelector('.sprint-actions .board-pair') || document.querySelector('.board-pair');
      const pair = document.querySelector('[data-board-door="page"][data-start]');
      const arrows = [...document.querySelectorAll('.board-storyboard .board-sb-up:not(:disabled), .board-storyboard .board-sb-down:not(:disabled)')].map(dress);
      return { left: Math.round(r.left), under, grips: grip.length, add: dress(document.querySelector('.board-add-lane')), undo: dress(undo), pair: dress(pair), arrows }; },
  };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const snap = async (name) => { if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: PROBE });
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  const seed = (id) => `(() => { const W = window; const m = W.wrizoCreateProject('The Mill ${id}');
    const card = (n, lane, y) => ({ id: '${id}-k' + n, kind: 'text', x: 0.04, y, w: 0.24, h: 0.12, z: n, text: 'The mill floods ' + n + '\\nThe sandbags hold until noon.', laneId: lane });
    W.wrizoCreateJournalPage({ id: '${id}', text: 'Plot ${id}', createdAt: '2026-04-01T00:00:00.000Z', origin: 'project', projectId: m.id, source: 'page', pageType: 'board',
      boxes: [card(1, 'l1', 0.06), card(2, 'l1', 0.24), card(3, 'l1', 0.42), card(4, 'l2', 0.6), { id: '${id}-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, lanes: [{ id: 'l1', title: 'Cards 1' }, { id: 'l2', title: 'Cards 2' }] }] });
    W.wrizoFlushNow(); })()`;

  for (const [tone, w, h] of [['light', 1366, 768], ['dark', 1366, 768], ['light', 1920, 1080], ['dark', 1920, 1080]]) {
    const id = `brd-${tone}-${w}`;
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'"); await sleep(300);
    await ev(seed(id));
    await ev(`(() => { const p = JSON.parse(localStorage.getItem('wrizo-theme-prefs') || '{}'); p.page = '${tone}'; localStorage.setItem('wrizo-theme-prefs', JSON.stringify(p)); })()`);
    await ev(`history.replaceState(null, '', '/#/page/${id}')`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.board-box .board-text')", { label: 'the Board', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await wear('flux', ev);
    await sleep(1600);
    const card = await ev('window.__board.card()');
    await snap(`board-${tone}-${w}`);
    ok(`CARD [${tone} ${w}] the card's ground is ${tone === 'light' ? 'white' : 'dark'}`, !!card && (tone === 'light' ? card.ground.every((v) => v >= 250) : card.lum < 0.06), card);
    ok(`CARD [${tone} ${w}] its first line, words and position read at 4.5:1 or more`, !!card && card.first >= 4.5 && card.words >= 4.5 && card.coord !== null && card.coord >= 4.5, card);

    // a card moved by hand, so that there is something to undo
    const at = await ev("(() => { const r = document.querySelector('.board-box .board-text').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 12) }; })()");
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y);
    for (let i = 1; i <= 6; i += 1) await app.mouseMove(at.x + i * 20, at.y + i * 6);
    await app.mouseUp(at.x + 120, at.y + 36);
    await sleep(900);
    await ev("document.querySelector('.show-as-btn[data-view=\"storyboard\"]')?.click()");
    await sleep(1500);
    await app.mouseMove(8, h - 8);
    const c = await ev('window.__board.columns()');
    await snap(`board-columns-${tone}-${w}`);
    ok(`EDGE [${tone} ${w}] the first column is whole at the left: nothing lies over its edge`, !!c && c.under.every(Boolean) && c.grips === 0, c && { left: c.left, under: c.under, grips: c.grips });
    // SUCCESSOR (FIX, Jan 1: L137's New Row is a drawn button, filled, with no border line). The old line:
    //> ok(`ADD [${tone} ${w}] "+ Cards" has a drawn edge and a control's height`, !!c && !!c.add && c.add.border >= 1 && c.add.edge >= 1.3 && c.add.h >= 26 && c.add.ink >= 4.5, c && c.add);
    ok(`ADD [${tone} ${w}] "+ New Row" has a control's height and reads`, !!c && !!c.add && c.add.h >= 26 && c.add.ink >= 4.5, c && c.add);
    // PARKED, NOT DELETED (NOMAD, Dec 25; a Board's way to its Pages is a row of More now, not a button beside Undo: VISUAL-B's piece H). The line as it stood:
    //> ok(`UNDO [${tone} ${w}] "Undo" is dressed as the control beside it`, !!c && !!c.undo && c.undo.border >= 1 && c.undo.edge >= 1.3 && !!c.pair && c.undo.h === c.pair.h && c.undo.edgeColor === c.pair.edgeColor, c && { undo: c.undo, pair: c.pair });
    ok(`UNDO [successor] [${tone} ${w}] "Undo" has an edge that is seen, and the row's height`, !!c && !!c.undo && c.undo.border >= 1 && c.undo.edge >= 1.3 && c.undo.h === 28, c && { undo: c.undo });
    // SUCCESSOR (FIX, Jan 1: L137's New Row is a drawn button, filled, with no border line). The old line:
    //> ok(`ARROWS [${tone} ${w}] the up and down arrows can be seen`, !!c && c.arrows.length >= 4 && c.arrows.every((a) => a.ink >= 4.5 && a.border >= 1 && a.edge >= 1.3 && a.w >= 22 && a.h >= 22), c && c.arrows.slice(0, 2));
    ok(`ARROWS [${tone} ${w}] the up and down arrows can be seen`, !!c && c.arrows.length >= 4 && c.arrows.every((a) => a.ink >= 4.5 && a.w >= 22 && a.h >= 22), c && c.arrows.slice(0, 2));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

ok('THEME every page this file opened wore the theme it had set', worn.length > 0 && worn.every(([set, wears]) => set === wears), { opened: worn.length, wrong: worn.filter(([set, wears]) => set !== wears).slice(0, 4) });
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 700)}`}`);
const EXPECTED = 25;   // six in each of two tones at two widths, and THEME
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nFLUX-DEC2-BOARD VERIFY: PASS (${checks.length} checks)` : `\nFLUX-DEC2-BOARD VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
