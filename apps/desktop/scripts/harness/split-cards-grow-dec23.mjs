// split-cards-grow-dec23.mjs - IN SPLIT SCREEN A CARD SHOWS ALL ITS WORDS (Fable, Dec 23, 10:04 am: "a Card there grows on the screen to show its words, as on the open Board, and nothing is saved"). A Board beside a Page is about half as
// wide as in its own window, and its words are the same 15, so a Card fitted to its words there showed its first line here, with nothing to say there was more. In the four themes, at 2560 x 1250 and 1366 x 768, a clean profile each:
//   G1  every text Card with room under it shows all its words: a tight one, one with a tag, a Person, one she sized by hand
//   G2  a Card with room keeps its height to the pixel, a Page Card keeps its own, and no Card moved
//   G3  her saved Board is byte for byte the same after it was opened beside the Page, shut and opened again
//   G4  a grown Card dragged by the pointer: its x and y are saved and nothing else, no other Card's
//   G5  a grown Card made taller by its corner starts from the height she sees: 40 px down is 40 px taller, and that is what is saved
//   G6  the canvas's paper reaches under the lowest grown Card
//   G8  a Card grows into the room under it and no further: a long one with another close below stops 8 px over it, and its words fade at its foot (they ran over the Card below on a laptop, where a Card is 71 px wide here)
//   G10 on a laptop the Board is laid out 1000 wide and opens at full size on her first Cards; Fit shows the whole of its width; at 2560 it is as wide as its side (Fable, Dec 23, 10:42 am)
//   G9  in Nomad no point of light stands on what is beside the Page
//   G7  in Nomad a circle too small for its words grows both ways on the screen until every word is inside it
// Verdict: `SPLIT-CARDS-GROW VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const T = (id, x, y, text, m = {}) => ({ id, kind: 'text', x, y, w: 0.17, h: 0.04, z: 1, text, updatedAt: AT, ...m });
const BOXES = [
  T('g1', 0.03, 0.03, 'The bell rings at low water and nobody owns up to it. Ask Mara who was on the wall that night, and who said they were.'), T('g2', 0.22, 0.03, 'Mara crosses before dawn. She counts the posts on the way out and again on the way home. #mara'),
  T('g3', 0.41, 0.03, 'Hesper Oake\nKeeps the harbour at Varn. Knows the tables by heart and lies about them.', { cardKind: 'person', fields: { born: 'Ledger 361' } }), T('g4', 0.6, 0.03, 'The guild meets on Tuesdays, and lies about it. Three of them voted twice.', { sizedByHand: true }),
  T('tall', 0.79, 0.28, 'The toll book has a page for every boat, and every boat has a debt, and every debt has a name beside it in red, and the names in red are read out on the first night of the year, and nobody claps.', { h: 0.05 }), T('under', 0.79, 0.36, 'Close below.', { h: 0.05 }),
  T('roomy', 0.79, 0.03, 'The crown is a bell.', { h: 0.16 }), { id: 'pp', kind: 'page-pin', x: 0.03, y: 0.36, w: 0.17, h: 0.22, z: 2, entryId: 'sg-page', updatedAt: AT },
  T('low', 0.41, 0.56, 'Below everything: the tide tables, the toll book, the names of the drowned, and the bill for the new bell, which nobody has paid.', { h: 0.035 }),
  T('ring', 0.6, 0.36, 'What the sea lends, it wants back, and it keeps its own tables. Nobody argues twice.', { w: 0.1, h: 0.1, cardShape: 'circle' }),
  { id: 'kd', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'born', name: 'Born', type: 'text' }] } }];
const WORDS = ['g1', 'g2', 'g3', 'g4', 'low'];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const stored = () => ev("JSON.stringify(window.wrizoStoredBoxes('sg-board'))");
  const beside = async () => { await ev("window.wrizoSplit.open('sg-page', { entryId: 'sg-board' }); null"); const there = await soft("!!document.querySelector('[data-split-board-canvas] [data-split-box=\"g1\"]')", 9000); await soft("document.fonts.status === 'loaded'", 5000); await sleep(1300); return there; };
  const READ = `(() => { const c = document.querySelector('[data-split-board-canvas]'); if (!c) return null; const cr = c.getBoundingClientRect(), W = c.offsetWidth, at = (id) => { const b = c.querySelector('[data-split-box="' + id + '"]'); if (!b) return null; const x = b.querySelector('.board-text'), r = b.getBoundingClientRect(), g = document.createRange(); let low = 0; if (x) { g.selectNodeContents(x); for (const k of g.getClientRects()) if (k.width > 1) low = Math.max(low, k.bottom); }
      return { x: Math.round(r.left - cr.left), y: Math.round(r.top - cr.top), w: Math.round(r.width), h: Math.round(r.height), hid: x ? Math.max(0, Math.round(x.scrollHeight - x.clientHeight)) : 0, past: Math.round(low - r.bottom), side: x ? Math.max(0, x.scrollWidth - x.clientWidth) : 0, shape: b.dataset.shape || null, cut: b.hasAttribute('data-cut'), fade: b.hasAttribute('data-cut') ? getComputedStyle(b, '::after').height : null }; };
    const all = {}; for (const b of c.querySelectorAll('[data-split-box]')) all[b.dataset.splitBox] = at(b.dataset.splitBox); return { theme: document.documentElement.dataset.theme, W, paper: Math.round(cr.height), foot: Math.max(...Object.values(all).map((q) => q.y + q.h)), all }; })()`;
  const S = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    const o = { tag: `${theme} ${w}`, theme };
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-sg-page', 'drafting'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'sg-page', text: 'The tide went out farther than anyone in Corrow had seen it go.', createdAt: AT, source: 'page', origin: 'loose' })}); window.wrizoCreateJournalPage(${J({ id: 'sg-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, createdAt: AT, boxes: BOXES })}); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/sg-page'); true`);
    await sleep(300); await app.reload(); await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash') && !!window.wrizoSplit && typeof window.wrizoStoredBoxes === 'function'", 20000); await sleep(900);
    o.first = await stored(); o.there = await beside(); await sleep(1500); o.read = await ev(READ);
    o.points = await ev("(() => { const s = document.querySelector('.wz-split-asset'); if (!s) return null; const r = s.getBoundingClientRect(), d = [...document.querySelectorAll('.nomad-door')].map((e) => e.getBoundingClientRect()).filter((q) => q.width > 0); return { all: d.length, on: d.filter((q) => q.left + q.width / 2 > r.left && q.left + q.width / 2 < r.right).length }; })()");
    const VIEW = "(() => { const w = document.querySelector('[data-split-board-wrap]').getBoundingClientRect(), c = document.querySelector('[data-split-board-canvas]'), r = c.getBoundingClientRect(), g = document.querySelector('[data-split-box=\"g1\"]').getBoundingClientRect(); return { side: Math.round(w.width), W: c.offsetWidth, s: Math.round(1000 * r.width / c.offsetWidth) / 1000, first: g.left >= w.left - 1 && g.right <= w.right + 1 && g.top >= w.top - 1, whole: r.left >= w.left - 2 && r.right <= w.right + 2 }; })()";
    o.open = await ev(VIEW); await ev("document.querySelector('[data-split-zoom=\"fit\"]').click(); null"); await sleep(400); o.fit = await ev(VIEW);
    await ev("window.wrizoSplit.close(); null"); await sleep(500); await beside(); await sleep(900); o.same = (await stored()) === o.first;
    // a grown Card dragged 60 right and 30 down; then its corner, 40 down
    const g = await ev("(() => { const r = document.querySelector('[data-split-box=\"g2\"]').getBoundingClientRect(); return { x: r.left + 24, y: r.top + 12 }; })()");
    await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y); for (let i = 1; i <= 6; i += 1) { await app.mouseMove(g.x + 10 * i, g.y + 5 * i); await sleep(25); } await app.mouseUp(g.x + 60, g.y + 30); await sleep(500);
    const was = JSON.parse(o.first), moved = JSON.parse(await stored());
    const diff = (a, b) => b.flatMap((q) => { const p = a.find((z) => z.id === q.id) ?? {}; return ['x', 'y', 'w', 'h', 'text'].filter((k) => p[k] !== q[k]).map((k) => `${q.id}.${k}`); });
    o.drag = diff(was, moved);
    // on a laptop's side her Card's corner may stand past the edge: it is moved back into view by the whole view (Fit would change the scale)
    if (w === 1366) { const e = await ev("(() => { const r = document.querySelector('[data-split-board-wrap]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - 14 }; })()"); await app.mouseMove(e.x, e.y); await app.mouseDown(e.x, e.y); for (let i = 1; i <= 6; i += 1) { await app.mouseMove(e.x - 30 * i, e.y); await sleep(20); } await app.mouseUp(e.x - 180, e.y); await sleep(300);
      const again = await ev("(() => { const r = document.querySelector('[data-split-box=\"g2\"]').getBoundingClientRect(); return { x: r.left + 24, y: r.top + 12 }; })()"); await app.mouseMove(again.x, again.y); await app.mouseDown(again.x, again.y); await app.mouseUp(again.x, again.y); await sleep(400); }
    const k = await ev("(() => { const b = document.querySelector('[data-split-box=\"g2\"]'), n = b.querySelector('[data-split-resize]'); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: b.offsetHeight }; })()");
    if (k) { await app.mouseMove(k.x, k.y); await app.mouseDown(k.x, k.y); for (let i = 1; i <= 5; i += 1) { await app.mouseMove(k.x, k.y + 8 * i); await sleep(25); } await app.mouseUp(k.x, k.y + 40); await sleep(500); }
    const sized = JSON.parse(await stored()), wide = o.read ? o.read.W : 1;
    o.size = k ? { from: k.h, shown: await ev("document.querySelector('[data-split-box=\"g2\"]').offsetHeight"), saved: Math.round(sized.find((q) => q.id === 'g2').h * wide), changed: diff(moved, sized) } : null;
    S.push(o);
  }
  const all = (f, list = S) => list.length > 0 && list.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f) => J(S.map((s) => { try { return [s.tag, f(s)]; } catch (e) { return [s.tag, String(e).slice(0, 60)]; } }));
  const px = (s, id, k) => Math.round(BOXES.find((b) => b.id === id)[k] * s.read.W);
  ok('G1 every text Card shows all its words', all((s) => s.there && s.read.theme === s.theme && WORDS.every((id) => s.read.all[id].hid <= 2 && s.read.all[id].past <= 0)), say((s) => WORDS.map((id) => `${id} h${s.read.all[id].h} hid ${s.read.all[id].hid}`)));
  ok('G2 a Card with room and a Page Card keep their height, and no Card moved', all((s) => Math.abs(s.read.all.roomy.h - px(s, 'roomy', 'h')) <= 1 && Math.abs(s.read.all.pp.h - px(s, 'pp', 'h')) <= 1 && BOXES.filter((b) => b.kind !== 'connection' && b.id !== 'ring').every((b) => Math.abs(s.read.all[b.id].x - px(s, b.id, 'x')) <= 1 && Math.abs(s.read.all[b.id].y - px(s, b.id, 'y')) <= 1 && Math.abs(s.read.all[b.id].w - px(s, b.id, 'w')) <= 1)), say((s) => [s.read.all.roomy.h, px(s, 'roomy', 'h'), s.read.all.pp.h, px(s, 'pp', 'h')]));
  ok('G3 her saved Board is byte for byte the same after two openings', all((s) => s.first.length > 900 && s.same), say((s) => s.same));
  ok("G4 a dragged Card saves its place and nothing else", all((s) => J([...s.drag].sort()) === '["g2.x","g2.y"]'), say((s) => s.drag));
  ok('G5 made taller by its corner, it starts from the height she sees', all((s) => !!s.size && Math.abs(s.size.shown - s.size.from - 40) <= 2 && Math.abs(s.size.saved - s.size.from - 40) <= 2 && s.size.changed.every((c) => /^g2\.[wh]$/.test(c))), say((s) => s.size));
  ok("G6 the paper reaches under the lowest Card", all((s) => s.read.paper >= s.read.foot), say((s) => [s.read.paper, s.read.foot]));
  ok('G8 a Card with another close below stops over it, and its words fade', all((s) => { const a = s.read.all.tall, b = s.read.all.under; return a.y + a.h <= b.y - 6 && a.y + a.h >= b.y - 10 && a.cut && a.hid > 2 && a.fade === '26px' && WORDS.every((id) => !s.read.all[id].cut); }), say((s) => [s.read.all.tall, s.read.all.under.y]));
  ok('G10 on a laptop laid out 1000 wide, opened at full size on her first Cards, and Fit shows its whole width; at 2560 as wide as its side', all((s) => s.open.s === 1 && s.open.first && s.fit.whole && (s.tag.endsWith('1366') ? s.open.W === 1000 && s.open.side < 600 && s.fit.s < 0.6 : s.open.W >= s.open.side - 14 && s.open.W > 1100 && s.fit.s === 1)), say((s) => [s.open, s.fit]));
  ok('G9 in Nomad no point of light stands on the Board beside the Page', all((s) => !!s.points && s.points.on === 0, S.filter((s) => s.theme === 'nomad')), say((s) => s.points));
  ok('G7 in Nomad a circle grows both ways until its words are inside', all((s) => s.read.all.ring.shape === 'circle' && s.read.all.ring.hid <= 2 && s.read.all.ring.side <= 2 && Math.abs(s.read.all.ring.w - s.read.all.ring.h) <= 2 && s.read.all.ring.w > px(s, 'ring', 'w'), S.filter((s) => s.theme === 'nomad')), say((s) => s.read.all.ring));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 10 ? 0 : 1);
console.log(failed ? `SPLIT-CARDS-GROW VERIFY: FAIL (${failed} of ${checks.length})` : `SPLIT-CARDS-GROW VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
