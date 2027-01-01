// THE TIMELINE OF A BOARD, ON ITS LINE (Fable, Dec 26; reorg/timeline/TimelineView.tsx). A Board's "Timeline" showed her events as loose Cards and no When. It is a view of its own now, and a Board of events opens on it.
//   T1  every look, both sizes: Timeline stands first and is on; every event stands on the line in the Board's own order with her When at its mark; neighbours with one When share a mark, one with none has a hollow mark
//   T2  ...and nothing lies over another thing, nothing is cut: the events, the Whens, the marks, the +
//   T3  a + between two marks: a new event there, the caret in its words, Tab to its When; what she types stands at its mark. The Card's square: a new one at the end
//   T4  a drag along the line moves an event in the Board's order and leaves its When; one Undo puts it back; Escape under a drag moves nothing
//   T5  a When pressed and typed is written on every event at that mark; one Undo
//   T6  by the keyboard: the arrows along the events, Alt and an arrow moves one, Enter opens its Card, Escape comes back to it
//   T7  an ordinary Board given its first event does not turn under her hands; Timeline is offered beside Cards
//   T8  Find's Timeline deals its questions and lands on the line; a reload stands there
//   T9  she goes and comes back with no reload: the line again, her last view kept; Cards still shows the Board as it was
//   T11 the people of her World each event names stand on it as faces, the same events as on a person's own screen; an event that names nobody has none
//   T12 one event on a Board of people: it opens on its Cards as it did, and its Timeline holds the event alone
//   T10 looking writes nothing: the Board is stored as it was, to the letter
// Red without the feature: every line but T10. Run: node scripts/harness/timeline-line-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = (v) => JSON.stringify(v), AT = '2026-04-01T00:00:00.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const kind = { id: 'kd', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'event', name: 'Event', fields: [{ id: 'when', name: 'When', type: 'text' }] }, updatedAt: AT };
const event = (id, i, text, when) => ({ id, kind: 'text', x: .05, y: .05 + i * .14, w: .28, h: .1, z: i + 1, seq: i, text, cardKind: 'event', ...(when ? { fields: { when } } : {}), updatedAt: AT });
const EVENTS = [kind, event('abbey', 0, 'The Glass Abbey is founded\nThe first ledger is begun. #abbey', 'Ledger 371'), event('flood', 1, 'The flood\nLow Hallow goes under. Varn takes its people in, and the bell rings late.', 'Ledger 398'), event('sluice', 2, 'Hesper shuts the sluice', 'Ledger 398'),
  event('harbour', 3, 'Maren takes the harbour\nHer mother counted hulls before her.', 'The winter after the second flood, before the ice went out'), event('missing', 4, 'The ledger goes missing', 'Ledger 426'), event('home', 5, 'Jory comes home\nOn a salt barge, in the wrong season.', '')];
const PLAIN = [{ id: 'p1', kind: 'text', x: .05, y: .05, w: .3, h: .12, z: 1, text: 'A plain Card', updatedAt: AT }, { id: 'p2', kind: 'text', x: .4, y: .05, w: .3, h: .12, z: 2, text: 'Another', updatedAt: AT }];
const LINE = `(() => { const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }, tl = document.querySelector('[data-timeline]'); if (!tl) return null;
  return { sheet: box(tl), marks: [...tl.querySelectorAll('.wz-tl-mark')].map((m) => ({ when: m.getAttribute('data-timeline-when'), side: m.getAttribute('data-side'), at: box(m.querySelector('.wz-tl-pin')), words: box(m.querySelector('[data-timeline-when-words]')), said: m.querySelector('[data-timeline-when-words]').textContent, cut: (() => { const s = m.querySelector('.wz-tl-events'); return s.scrollHeight - s.clientHeight; })(), events: [...m.querySelectorAll('[data-timeline-event]')].map((e) => ({ id: e.getAttribute('data-timeline-event'), at: box(e), name: e.querySelector('.wz-tl-name')?.textContent ?? '' })) })), end: box(tl.querySelector('[data-timeline-add][data-end]')) }; })()`;
const ORDER = "[...document.querySelectorAll('[data-timeline-event]')].map((e) => e.getAttribute('data-timeline-event')).join(' ')";
const WHENS = "[...document.querySelectorAll('.wz-tl-mark')].map((m) => m.getAttribute('data-timeline-when')).join(' | ')";
const VIEWS = "[...document.querySelectorAll('.wz-view-words:not(.wz-view-menu) > .show-as-btn')].map((b) => [b.textContent.trim(), b.getAttribute('aria-pressed')])";
const apart = (a, b) => a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const boot = async (theme, w, h) => {
      await app.emulateDpr(1, w, h); await ev("location.hash = '#/'; null"); await sleep(200);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window; for (const [id, text, boxes] of ${J([['ev', 'Timeline', EVENTS], ['pl', 'Ideas', PLAIN]])}) W.wrizoCreateJournalPage({ id, text, createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes }); W.wrizoCreateJournalPage({ id: 'pg', text: 'The bell rang.', createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'manuscript' }); W.wrizoFlushNow(); return null; })()`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
    };
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); const there = await soft("!!document.querySelector('[data-timeline], .board-canvas, .forward-only-editor') && !document.querySelector('.wz-splash')", 15000); await sleep(1300); return there; };
    const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    const press = async (sel, wait = 500) => { const p = await spot(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(120); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const key = async (k, o = {}) => { const code = k.length === 1 ? `Key${k.toUpperCase()}` : k, n = { ArrowRight: 39, ArrowLeft: 37, Enter: 13, Escape: 27, End: 35, Home: 36 }[k] ?? k.toUpperCase().charCodeAt(0); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n, modifiers: (o.alt ? 1 : 0) + (o.ctrl ? 2 : 0) }); await sleep(450); };
    const enter = async () => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, ...(type === 'keyDown' ? { text: '\r', unmodifiedText: '\r' } : {}) }); await sleep(450); };   // with its character, or a button is not pressed
    const drag = async (id, to, end = 'up') => { const a = await spot(`[data-timeline-event="${id}"]`), b = await spot(to); if (!a || !b) return false; await app.mouseMove(a.x, a.y); await app.mouseDown(a.x, a.y); for (let i = 1; i <= 8; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(a.x + ((b.x - a.x) * i) / 8), y: a.y, button: 'left', buttons: 1 }); await sleep(30); } if (end === 'Escape') await key('Escape'); await app.mouseUp(b.x, a.y); await sleep(600); return true; };
    const saved = (id) => ev(`(async () => { window.wrizoFlushNow(); await new Promise((r) => setTimeout(r, 2600)); window.wrizoFlushNow(); await new Promise((r) => setTimeout(r, 300)); return new Promise((r) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => { const q = o.result.transaction('journalEntries').objectStore('journalEntries').get(${J(id)}); q.onsuccess = () => r(JSON.stringify(q.result?.boxes ?? null)); }; }); })()`);

    let first = null;
    for (const [theme, name, w, h] of [['machina', 'Machina', 1366, 768], ['plateau', 'Arbor', 2560, 1250], ['flux', 'Flux', 1366, 768], ['nomad', 'Nomad', 2560, 1250], ['machina', 'Machina', 2560, 1250], ['plateau', 'Arbor', 1366, 768], ['nomad', 'Nomad', 1366, 768], ['flux', 'Flux', 2560, 1250]]) {
      await boot(theme, w, h); const was = await saved('ev'); await open('ev'); const l = await ev(LINE), views = await ev(VIEWS);
      const m = l?.marks ?? [];
      // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
      //> ok(`T1 [${name} ${w}] a Board of events opens on its line, in its own order, each When at its mark`, !!l && J(views.slice(0, 3)) === J([['Timeline', 'true'], ['Cards', 'false'], ['Storyboard', 'false']]) && m.length === 5 && J(m.map((x) => x.events.map((e) => e.id))) === J([['abbey'], ['flood', 'sluice'], ['harbour'], ['missing'], ['home']]) && m[0].said === 'Ledger 371' && m[1].said === 'Ledger 398' && m[4].when === '' && m[4].said === 'No When Yet' && m.every((x, i) => x.side === (i % 2 ? 'under' : 'over')), { views, m: m.map((x) => [x.when, x.said, x.side, x.events.map((e) => e.id)]) });
      ok(`T1 [${name} ${w}] a Board of events opens on its line, in its own order, each When at its mark`, !!l && J(views.slice(0, 3)) === J([['Timeline', 'true'], ['Board', 'false'], ['Storyboard', 'false']]) && m.length === 5 && J(m.map((x) => x.events.map((e) => e.id))) === J([['abbey'], ['flood', 'sluice'], ['harbour'], ['missing'], ['home']]) && m[0].said === 'Ledger 371' && m[1].said === 'Ledger 398' && m[4].when === '' && m[4].said === 'No When Yet' && m.every((x, i) => x.side === (i % 2 ? 'under' : 'over')), { views, m: m.map((x) => [x.when, x.said, x.side, x.events.map((e) => e.id)]) });
      const all = m.flatMap((x) => [...x.events.map((e) => ['event ' + e.id, e.at]), ['when ' + x.when.slice(0, 12), x.words]]), over = [], past = [];
      for (let i = 0; i < all.length; i += 1) for (let k = i + 1; k < all.length; k += 1) if (!apart(all[i][1], all[k][1])) over.push([all[i][0], all[k][0]]);
      for (const [n, b] of all) if (l && (b[0] < l.sheet[0] || b[1] < l.sheet[1] || b[3] > l.sheet[3] || b[3] > h)) past.push([n, b]);
      ok(`T2 [${name} ${w}] nothing on it lies over another thing and nothing is cut`, !!l && all.length === 11 && !over.length && !past.length && m.every((x) => x.cut <= 1) && m.every((x) => x.at[3] - x.at[1] >= 7) && l.end[0] > m[4].at[0], { over, past, cut: m.map((x) => x.cut), sheet: l?.sheet });
      if (!first) first = [was, await saved('ev')];
    }
    ok('T10 looking writes nothing: the Board is stored as it was', !!first && first[0] === first[1] && first[0].length > 400, first?.map((x) => x?.length));

    await boot('machina', 1920, 970); await open('ev');
    if (!(await ev("!!document.querySelector('[data-timeline]')"))) { for (const t of ['T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T11', 'T12']) ok(`${t} there is no line`, false); return; }
    await press('[data-timeline-add="1"]', 1000); const at3 = await ev("({ field: !!document.activeElement?.closest?.('.board-popup-editor'), order: " + ORDER + " })"); await app.key('Tab'); await sleep(400); at3.tab = await ev("!!document.activeElement?.closest?.('[data-card-field=\"when\"]')"); await app.typeKeys('Ledger 380'); await sleep(300); await key('Escape'); await sleep(500); const w3 = await ev(WHENS), n3 = await ev(ORDER);
    await press('[data-board-edge="card"]', 900); const o3 = await ev(ORDER); await key('Escape'); await sleep(400);
    // PARKED (VISUAL-B, Dec 26; Fable: a new event opens with her caret in its words, as every Card does; Tab takes her to its When). As it stood, the two lines:
    //> await press('[data-timeline-add="1"]', 1000); const at3 = await ev("({ field: !!document.activeElement?.closest?.('[data-card-field=\"when\"]'), order: " + ORDER + " })"); await app.typeKeys('Ledger 380'); await sleep(300); await key('Escape'); await sleep(500); const w3 = await ev(WHENS), n3 = await ev(ORDER);
    //> ok('T3 a + puts a new event there with the caret in its When, and what she types stands at its mark; the Card square puts one at the end', at3.field && n3.split(' ').length === 7 && n3.split(' ')[0] === 'abbey' && n3.split(' ')[2] === 'flood' && w3.startsWith('Ledger 371 | Ledger 380 | Ledger 398') && o3.split(' ').length === 8 && o3.startsWith(n3), { at3, w3, n3, o3 });
    ok('T3 a + puts a new event there with the caret in its words, Tab takes her to its When, and what she types stands at its mark; the Card square puts one at the end', at3.field && at3.tab && n3.split(' ').length === 7 && n3.split(' ')[0] === 'abbey' && n3.split(' ')[2] === 'flood' && w3.startsWith('Ledger 371 | Ledger 380 | Ledger 398') && o3.split(' ').length === 8 && o3.startsWith(n3), { at3, w3, n3, o3 });

    await boot('machina', 1920, 970); await open('ev'); const o0 = await ev(ORDER), h0 = await ev(WHENS);
    await drag('home', '[data-timeline-add="1"]'); const o4 = await ev(ORDER), h4 = await ev(WHENS); await key('z', { ctrl: true }); const back4 = await ev(ORDER); await drag('missing', '[data-timeline-add="1"]', 'Escape'); const esc4 = await ev(ORDER), dlg4 = await ev("!!document.querySelector('[role=\"dialog\"]')");
    ok('T4 a drag moves an event and leaves its When, one Undo puts it back, Escape under a drag moves nothing and opens nothing', o4 === 'abbey home flood sluice harbour missing' && h4 === 'Ledger 371 |  | Ledger 398 | The winter after the second flood, before the ice went out | Ledger 426' && back4 === o0 && esc4 === o0 && !dlg4, { o0, o4, h4, back4, esc4, dlg4 });

    await press('.wz-tl-mark[data-timeline-when="Ledger 398"] [data-timeline-when-words]'); await app.typeKeys('Ledger 399'); await key('Enter'); const h5 = await ev(WHENS), two = JSON.parse(await saved('ev')).filter((b) => b.fields?.when === 'Ledger 399').map((b) => b.id); await key('z', { ctrl: true }); const b5 = await ev(WHENS);
    ok('T5 a When typed at a mark is written on every event there; one Undo', h5 === h0.replace('Ledger 398', 'Ledger 399') && J(two) === J(['flood', 'sluice']) && b5 === h0, { h5, two, b5 });

    await ev("document.querySelector('[data-timeline-event=\"abbey\"]').focus(); null"); await key('ArrowRight'); await key('ArrowRight'); await key('ArrowRight'); const at6 = await ev("document.activeElement?.getAttribute('data-timeline-event')"); await key('ArrowRight', { alt: true }); const o6 = await ev(ORDER), on6 = await ev("document.activeElement?.getAttribute('data-timeline-event')");
    await enter(); const card6 = await soft("!!document.querySelector('[role=\"dialog\"]')", 3000); await sleep(400); await key('Escape'); await sleep(500); const home6 = await ev("({ card: !!document.querySelector('[role=\"dialog\"]'), at: document.activeElement?.getAttribute('data-timeline-event') })");
    ok('T6 by the keyboard: along the events, one moved, its Card opened, and back on it', at6 === 'harbour' && o6 === 'abbey flood sluice missing harbour home' && on6 === 'harbour' && card6 && !home6.card && home6.at === 'harbour', { at6, o6, on6, card6, home6 });

    await open('pl'); const v7 = await ev(VIEWS); await ev("(() => { const e = window.wrizoGetEntry?.('pl'); return null; })()"); const p7 = await spot('.board-box[data-box-id="p1"]'); if (p7) await app.doubleClick(p7.x, p7.y); await soft("!!document.querySelector('[role=\"dialog\"] [data-card-kind]')", 6000);
    const made7 = await ev("(() => { const s = document.querySelector('[role=\"dialog\"] select[data-card-kind]'); return s ? [...s.options].map((o) => o.textContent.trim()) : null; })()");
    // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
    //> ok('T7 a Board of plain Cards has no Timeline, and opens on its Cards', J(v7.slice(0, 2)) === J([['Cards', 'true'], ['Storyboard', 'false']]) && !(await ev("!!document.querySelector('[data-timeline]')")), { v7, made7 }); await key('Escape');
    ok('T7 a Board of plain Cards has no Timeline, and opens on its Board', J(v7.slice(0, 2)) === J([['Board', 'true'], ['Storyboard', 'false']]) && !(await ev("!!document.querySelector('[data-timeline]')")), { v7, made7 }); await key('Escape');

    await open('pg'); await app.keyCombo('k'); await sleep(700); await app.typeKeys('new timeline'); await sleep(700); await key('Enter'); await soft("!!document.querySelector('[data-timeline]')", 9000); await sleep(900); const l8 = await ev(LINE); const h8 = await ev('location.hash'); await ev('window.wrizoFlushNow(); null'); await sleep(900); await app.reload(); await soft("!!document.querySelector('[data-timeline]')", 15000); await sleep(900); const r8 = await ev(LINE);
    ok('T8 Find\'s Timeline lands on the line with its questions, and stands there after a reload', l8?.marks.length === 5 && l8.marks.every((m) => m.when === '' && m.events.length === 1) && r8?.marks.length === 5 && /#\/page\/[^/?]+$/.test(h8), { l8: l8?.marks.length, r8: r8?.marks.length, h8 });

    await open('ev'); await press('.show-as-btn[data-view="open"]', 900); const c9 = await ev("({ cards: document.querySelectorAll('.board-canvas [data-box-id]').length, line: !!document.querySelector('[data-timeline]') })"); await open('pg'); await open('ev'); const v9 = await ev(VIEWS); await press('.show-as-btn[data-view="time"]', 900); await open('pg'); await open('ev'); const w9 = await ev(VIEWS);
    ok('T9 her last view is kept as she goes and comes: Cards, then the line', c9.cards >= 6 && !c9.line && v9[1][1] === 'true' && v9[0][1] === 'false' && w9[0][1] === 'true', { c9, v9, w9 });

    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), s = W.wrizoCreateProject('World', 'creative'); W.wrizoSetProjectDrawer(s.id, d.id);
      const person = (id, i, text) => ({ id, kind: 'text', x: .05, y: .05 + i * .14, w: .28, h: .1, z: i + 1, seq: i, text, cardKind: 'person', updatedAt: ${J(AT)} });
      W.wrizoCreateJournalPage({ id: 'ppl', text: 'People', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: s.id, pageType: 'board', boxes: [{ id: 'kp', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'person', name: 'Person', fields: [] }, updatedAt: ${J(AT)} }, person('maren', 0, 'Maren Oake'), person('jory', 1, 'Jory Oake'), person('hesper', 2, 'Hesper Oake')] });
      W.wrizoCreateJournalPage({ id: 'tim', text: 'Timeline', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: s.id, pageType: 'board', boxes: ${J(EVENTS)} }); W.wrizoFlushNow(); return null; })()`); await sleep(400);
    await open('tim'); await soft("!!document.querySelector('[data-timeline-cast]')", 5000); const f11 = await ev("Object.fromEntries([...document.querySelectorAll('[data-timeline-event]')].map((e) => [e.getAttribute('data-timeline-event'), e.querySelector('[data-timeline-cast]')?.getAttribute('data-timeline-cast') ?? '']))");
    await ev("location.hash = '#/who/ppl/maren'; null"); await soft("document.querySelectorAll('[data-who-years] [data-who-year], [data-who-years] .wz-who-year').length > 0", 9000); await sleep(700); const y11 = await ev("[...document.querySelectorAll('.wz-who-year')].map((e) => e.textContent.trim().slice(0, 160))");
    ok('T11 who is in each event stands on it, the same events as on a person\'s own screen; one that names nobody has none', J(f11) === J({ abbey: '', flood: '', sluice: 'hesper', harbour: 'maren', missing: '', home: 'jory' }) && y11.length === 1 && /Maren takes the harbour/.test(y11[0]), { f11, y11 });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'mix', text: 'Everyone', createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes: ${J([kind, event('only', 0, 'The flood', 'Ledger 398'), { ...event('ilse', 1, 'Brother Ilse', ''), cardKind: undefined }])} }); window.wrizoFlushNow(); return null; })()`); await sleep(300);
    await open('mix'); const v12 = await ev(VIEWS), c12 = await ev("document.querySelectorAll('.board-canvas [data-box-id]').length"); await press('.show-as-btn[data-view="time"]', 900); const o12 = await ev(ORDER);
    // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
    //> ok('T12 one event on a Board of other things: it opens on its Cards, and its Timeline holds the event alone', v12.some((x) => x[0] === 'Cards' && x[1] === 'true') && v12.some((x) => x[0] === 'Timeline') && c12 === 2 && o12 === 'only', { v12, c12, o12 });
    ok('T12 one event on a Board of other things: it opens on its Board, and its Timeline holds the event alone', v12.some((x) => x[0] === 'Board' && x[1] === 'true') && v12.some((x) => x[0] === 'Timeline') && c12 === 2 && o12 === 'only', { v12, c12, o12 });
  }, { needsMultiTouch: false });
} catch (e) { console.log(`FAIL  the run: ${String(e?.stack || e).slice(0, 400)}`); fails += 1; }
const EXPECTED = 26, pass = !fails && count === EXPECTED;
console.log(`\nTIMELINE-LINE-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
