// board-larger-dec23.mjs - THE OPEN BOARD AT 2560: WHAT IS ON THE CARDS IS THE SIZE TABLE'S (Fable, Dec 23, 7:31 am, today-dec23.md: "The open Board painted larger at 2560 ... The check first: her saved Board is byte for byte the same
// before and after"). In the new look the Board runs from the rail to the window's edge already; its words stood at 15 at every width. One mixed Board (text Cards with a tag, tight and roomy; a Person; a Page Card; links), a clean profile
// for each theme:
//   S1  her saved Board is byte for byte the same after it was opened at 2560, at 1920 and at 1366, in all four themes, and after a change of theme (window.wrizoStoredBoxes, the store's own copy)
//   S2  a Card dragged by the pointer moves by exactly the pointer's way (2 px), at 2560, and only then is anything saved: that Card's x and y, no other Card's
//   S3  the whole Board stands in its window at 2560: nothing runs off to the side, and her zoom reads true size
//   W1  at 2560 a Card's words, a Page Card's title and its label are the table's (Machina and Flux 17, 18, 13; Arbor 18, 19, 14; Nomad 17, 17, 13.5), a tag keeps its 15 (the table says less than it has today, and nothing shrinks), and
//       the sides have the table's 20 (Nomad's Cards have no border and keep their 8)
//   W2  at 1366 they are what they were: words 15, a Page Card's title 15, a tag 15, the sides 8; only a Page Card's label of 9 is the labels' 11 (Nomad 12)
//   W3  every word on a Card is inside it at both sizes, and at 2560 no Card grew over the Card below it, 40 px under a Card fitted to its words
//   W5  in Flux at 2560 no word of a text Card stands under the Card's own place line ("X 220 · Y 300"), which has a ground of its own
//   W4  the size is the Board's own width's, not the window's (Fable, Dec 23, 8:15 am): the same Board beside a Page in Split Screen, in the same 2560 window, has words of 15 (it is about 1180 wide there, a laptop's Board)
// Verdict: `BOARD-LARGER VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const T = (id, x, y, text, m = {}) => ({ id, kind: 'text', x, y, w: 0.17, h: 0.09, z: 1, text, updatedAt: AT, ...m });
const L = (id, name, to) => ({ id, name, type: 'link', ...(to ? { to } : {}) });
const BOXES = [
  T('a1', 0.03, 0.03, 'The bell rings at low water and nobody owns up to it. Ask Mara who was on the wall that night, and who said they were. #odren', { h: 0.034 }), T('a2', 0.22, 0.03, 'Mara crosses before dawn. She counts the posts on the way out and again on the way home, and the second count is one short.', { h: 0.034 }),
  T('a3', 0.41, 0.03, 'Hesper Oake\nKeeps the harbour at Varn.', { cardKind: 'person', fields: { born: 'Ledger 361' } }), T('a4', 0.6, 0.03, 'What the sea lends, it wants back. #theme'), { id: 'pp', kind: 'page-pin', x: 0.79, y: 0.03, w: 0.17, h: 0.12, z: 2, entryId: 'bl-page', updatedAt: AT },
  T('c2', 0.22, 0.083, 'The second count.', { h: 0.045 }),
  T('b1', 0.03, 0.3, 'Find out who holds the guild key. #todo'), T('b2', 0.22, 0.3, 'The guild meets on Tuesdays, and lies about it.', { sizedByHand: true }),
  { id: 'c1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, from: 'a1', to: 'b1', updatedAt: AT },
  { id: 'kd', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'person', name: 'Person', fields: [L('parent', 'Parent', 'person'), { id: 'born', name: 'Born', type: 'text' }] } }];
const THEMES = [['machina', { words: 17, title: 18, tag: 15, label: 13, pad: 20, small: 11 }], ['plateau', { words: 18, title: 19, tag: 15, label: 14, pad: 20, small: 11 }], ['flux', { words: 17, title: 18, tag: 15, label: 13, pad: 20, small: 11 }], ['nomad', { words: 17, title: 17, tag: 15, label: 13.5, pad: 8, small: 12 }]];
const HIGH = { 2560: 1250, 1920: 1040, 1366: 768 };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const stored = () => ev("JSON.stringify(window.wrizoStoredBoxes('bl-board'))");
  const open = async (w) => { await app.emulateDpr(1, w, HIGH[w]); await ev("history.replaceState(null, '', '/?reorg=1#/page/bl-board'); null"); await app.reload(); const there = await soft("!!document.querySelector('.board-canvas [data-box-id=\"a1\"]') && !document.querySelector('.wz-splash') && typeof window.wrizoStoredBoxes === 'function'", 20000); await soft("document.fonts.status === 'loaded'", 6000); await sleep(3200); return there; };   // past the Board's own 2 s autosave
  const READ = `(() => { const px = (e, k) => e ? parseFloat(getComputedStyle(e)[k]) : null, box = (id) => document.querySelector('.board-canvas [data-box-id="' + id + '"]'), t = box('a1')?.querySelector('.board-text'), w = document.querySelector('.board-canvas-wrap'), c = document.querySelector('.board-canvas');
    const cards = [...document.querySelectorAll('.board-canvas .board-box')].map((b) => { const r = b.getBoundingClientRect(), x = b.querySelector('.board-text'); return { id: b.dataset.boxId, l: r.left, t: r.top, r: r.right, b: r.bottom, cut: x ? Math.round(x.scrollHeight - x.clientHeight) : 0, under: (() => { const p = b.querySelector('.flux-card-coord'); if (!p || !x || b.dataset.kind !== 'text') return null; const g = document.createRange(); g.selectNodeContents(x); const q = p.getBoundingClientRect(); return [...g.getClientRects()].some((k) => k.width > 2 && k.bottom > q.top + 2 && k.top < q.bottom && k.left < q.right && k.right > q.left); })() }; });
    const over = []; for (const p of cards) for (const q of cards) if (p.id < q.id && p.l < q.r - 1 && q.l < p.r - 1 && p.t < q.b - 1 && q.t < p.b - 1) over.push(p.id + '+' + q.id);
    return { theme: document.documentElement.dataset.theme, k: c.getBoundingClientRect().width / c.offsetWidth, words: px(t, 'fontSize'), title: px(box('pp')?.querySelector('.board-pin-title'), 'fontSize'), tag: px(t?.querySelector('.wz-tag'), 'fontSize'), label: px(box('pp')?.querySelector('.board-pin-badge'), 'fontSize'), pad: px(t, 'paddingLeft'), canvas: Math.round(c.getBoundingClientRect().width), side: w.scrollWidth - w.clientWidth, zoomed: c.hasAttribute('data-f3-zoomed'), n: cards.length, placed: cards.filter((x) => x.under !== null).length, under: cards.filter((x) => x.under).map((x) => x.id), cut: cards.filter((x) => x.cut > 2).map((x) => x.id + ' ' + x.cut), over }; })()`;
  const S = [];
  for (const [theme, table] of THEMES) {
    const o = { theme, table, at: {} };
    await app.emulateDpr(1, 2560, 1250); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'bl-page', text: 'The tide went out farther than anyone in Corrow had seen it go.\n\nBehind her someone was ringing the harbour bell.', createdAt: AT, source: 'page', origin: 'loose' })}); window.wrizoCreateJournalPage(${J({ id: 'bl-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, createdAt: AT, boxes: BOXES })}); window.wrizoFlushNow(); true`);
    await sleep(500); o.first = await stored();
    // SUCCESSOR (Fable, Dec 26, 5:50: her Cards are read once they have stood still for half a second; letters that come late move them). As it stood, verbatim:
    //> for (const w of [2560, 1920, 1366, 2560]) { o.there = (await open(w)) && o.there !== false; o.at[w] = await ev(READ); o.at[w].same = (await stored()) === o.first; }
    const still = async () => { let was = '', same = 0; for (let k = 0; k < 80 && same < 5; k += 1) { const now = await ev("JSON.stringify([...document.querySelectorAll('.board-canvas [data-box-id]')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }))"); same = now === was ? same + 1 : 0; was = now; await sleep(100); } };
    for (const w of [2560, 1920, 1366, 2560]) { o.there = (await open(w)) && o.there !== false; await still(); o.at[w] = await ev(READ); console.log("PROBE " + w + " " + (await ev("JSON.stringify([document.documentElement.getAttribute('data-theme'), ...['a2','c2'].map((id) => { const e = document.querySelector('.board-canvas [data-box-id=\"' + id + '\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [id, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })])"))); o.at[w].same = (await stored()) === o.first; }
    // a drag, at 2560: the pointer goes 160 right and 90 down
    const a = await ev("(() => { const r = document.querySelector('.board-canvas [data-box-id=\"b1\"]').getBoundingClientRect(); const c = document.querySelector('.board-canvas').getBoundingClientRect(); return { x: r.left + 60, y: r.bottom - 14, l: r.left - c.left, t: r.top - c.top, board: [Math.round(c.left), Math.round(c.top)], wide: c.width }; })()");
    await app.mouseMove(a.x, a.y); await app.mouseDown(a.x, a.y); for (let i = 1; i <= 8; i += 1) { await app.mouseMove(a.x + 20 * i, a.y + 90 * i / 8); await sleep(30); } await app.mouseUp(a.x + 160, a.y + 90); await sleep(3000);
    const b = await ev("(() => { const r = document.querySelector('.board-canvas [data-box-id=\"b1\"]').getBoundingClientRect(); const c = document.querySelector('.board-canvas').getBoundingClientRect(); return { l: r.left - c.left, t: r.top - c.top, board: [Math.round(c.left), Math.round(c.top)] }; })()"), was = JSON.parse(o.first), now = JSON.parse(await stored());
    o.drag = { dx: Math.round(b.l - a.l), dy: Math.round(b.t - a.t), saved: ['x', 'y'].map((k) => Math.round((now.find((q) => q.id === 'b1')[k] - was.find((q) => q.id === 'b1')[k]) * a.wide)), board: [a.board, b.board], moved: now.filter((q) => { const p = was.find((z) => z.id === q.id); return p && (p.x !== q.x || p.y !== q.y); }).map((q) => q.id) };
    // the same Board beside a Page, in the same window
    await ev("history.replaceState(null, '', '/?reorg=1#/page/bl-page'); null"); await app.reload(); await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash') && !!window.wrizoSplit", 20000); await sleep(900);
    await ev("window.wrizoSplit.open('bl-page', { entryId: 'bl-board' }); null"); await soft("!!document.querySelector('[data-split-board-canvas] [data-split-box=\"a1\"]')", 9000); await sleep(1200);
    o.split = await ev("(() => { const c = document.querySelector('[data-split-board-canvas]'); if (!c) return null; const px = (s) => { const e = c.querySelector(s); return e ? parseFloat(getComputedStyle(e).fontSize) : null; }; return { theme: document.documentElement.dataset.theme, wide: c.offsetWidth, window: innerWidth, words: px('[data-split-box=\"a1\"] .board-text'), label: px('.board-pin-badge'), pad: parseFloat(getComputedStyle(c.querySelector('[data-split-box=\"a1\"] .board-text')).paddingLeft) }; })()");
    await ev("window.wrizoSplit.close(); null"); await sleep(400);
    S.push(o);
  }
  // a change of theme on the open Board saves nothing either
  const before = await stored(); await ev("window.wrizoTheme?.set?.('machina'); null"); await sleep(3200); const after = await stored();
  const say = (f) => J(S.map((s) => [s.theme, f(s)])), all = (f, list = S) => list.length > 0 && list.every((s) => { try { return !!f(s); } catch { return false; } });
  ok('S1 her saved Board is byte for byte the same after opening at 2560, 1920 and 1366, in four themes, and after a change of theme', all((s) => s.there && s.first.length > 900 && [2560, 1920, 1366].every((w) => s.at[w].same && s.at[w].theme === s.theme && s.at[w].n === 8)) && before === after, say((s) => [2560, 1920, 1366].map((w) => `${w} ${s.at[w].same}`)));
  ok("S2 a dragged Card goes the pointer's way to the pixel, and it alone is saved moved", all((s) => Math.abs(s.drag.dx - 160) <= 2 && Math.abs(s.drag.dy - 90) <= 2 && Math.abs(s.drag.saved[0] - 160) <= 2 && Math.abs(s.drag.saved[1] - 90) <= 2 && J(s.drag.moved) === '["b1"]'), say((s) => s.drag));
  ok('S3 the whole Board stands in its window at 2560, at true size', all((s) => s.at[2560].side <= 1 && !s.at[2560].zoomed && s.at[2560].canvas > 2200), say((s) => [s.at[2560].canvas, s.at[2560].side, s.at[2560].zoomed]));
  ok("W1 at 2560 the Cards' words, titles and labels are each theme's table, the tags no smaller than today, the sides the table's", all((s) => ['words', 'title', 'tag', 'label', 'pad'].every((k) => Math.abs(s.at[2560][k] - s.table[k]) <= 0.26)), say((s) => ['words', 'title', 'tag', 'label', 'pad'].map((k) => s.at[2560][k])));
  ok('W2 at 1366 they are what they were, a Page Card\'s label excepted', all((s) => s.at[1366].words === 15 && s.at[1366].title === 15 && s.at[1366].tag === 15 && s.at[1366].pad === 8 && s.at[1366].label === s.table.small), say((s) => ['words', 'title', 'tag', 'label', 'pad'].map((k) => s.at[1366][k])));
  ok('W3 no word is cut off at 2560 or at 1366, and at 2560 no Card stands over another', all((s) => [2560, 1366].every((w) => s.at[w].cut.length === 0) && s.at[2560].over.length === 0), say((s) => [2560, 1366].map((w) => [s.at[w].cut, s.at[w].over])));
  ok("W5 in Flux at 2560 no word stands under its Card's place line", S.filter((s) => s.theme === 'flux').every((s) => s.at[2560].placed >= 6 && s.at[2560].under.length === 0), say((s) => [s.at[2560].placed, s.at[2560].under]));
  ok("W4 the size is the Board's width's, not the window's: beside a Page in a 2560 window the same Board's words are 15, its label the laptop's, its sides 8", all((s) => s.split.theme === s.theme && s.split.window === 2560 && s.split.wide > 300 && s.split.wide < 1300 && s.split.words === 15 && s.split.label === (s.split.wide < 1100 ? 9 : s.table.small) && s.split.pad === 8), say((s) => s.split));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 8 ? 0 : 1);
console.log(failed ? `BOARD-LARGER VERIFY: FAIL (${failed} of ${checks.length})` : `BOARD-LARGER VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
