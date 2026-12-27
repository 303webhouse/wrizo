// A CARD HAS A HEAD (Fable, Dec 26, 12:39). Where a Card has a first line and more under it, that line is its head in every look: weight 600. Known by her own line break, never by where the screen breaks it.
// A person's and a place's name the same. A Card of one paragraph has no head. All four looks at 1366.
//   D1  two paragraphs: the first is the head, at 600; the words are the same words
//   D2  one paragraph, long enough to wrap: no head, and its first screen line is not strong
//   D3  a first paragraph that wraps onto two screen lines is the head whole
//   D4  a person's and a place's name, alone on the Card, stand as heads
//   D5  beside a Page the same; D6  on the Storyboard the same; D7  on the Timeline a name with words under it is strong, a lone line is not; D8  at a phone's width the same
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 700)}`}`); };
const card = (id, text, x, y, more = {}) => ({ id, kind: 'text', text, x, y, w: 0.18, h: 0.09, z: 1, updatedAt: AT, ...more });
const LONG = 'A first paragraph long enough that it must turn over onto a second line of this Card';
const CARDS = [card('two', 'The harbor\nA grey morning, and the boats out past the wall', 0.04, 0.03), card('one', 'One paragraph only, long enough that it must turn over onto a second line of this Card and a third', 0.26, 0.03),
  card('wrap', `${LONG}\nAnd more under it`, 0.48, 0.03), card('who', 'Mara Quill', 0.7, 0.03, { cardKind: 'person' }), card('where', 'The Quay', 0.04, 0.22, { cardKind: 'studio-place' }),
  card('ev1', 'The flood', 0.26, 0.22, { cardKind: 'event' }), card('ev2', 'The fire\nIt burned all night', 0.48, 0.22, { cardKind: 'event' })];
// what a Card draws: its head (the words and weight), whether its first screen line is strong, and its words as they read
const read = (q) => `(() => { const box = ${q}; const t = box?.querySelector('.board-face-words, .board-photo-words') ?? box?.querySelector('.board-text') ?? box; if (!t) return null; const h = t.querySelector('.wz-head'); const w = (e, p) => Number(getComputedStyle(e, p).fontWeight);
  return { head: h ? h.textContent : null, weight: h ? w(h) : null, rows: h ? new Set([...h.getClientRects()].map((r) => Math.round(r.top))).size : 0, strong: Math.max(w(t), h ? 0 : w(t, '::first-line')) >= 600, words: t.textContent }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (id) => ev(read(`document.querySelector('.board-canvas .board-box[data-box-id="${id}"]')`));
    for (const theme of ['nomad', 'machina', 'flux', 'plateau']) {
      const tag = `[${theme}]`;
      await app.emulateDpr(1, 1366, 768); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour','done'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'app', timeout: 25000 });
      await ev(`window.wrizoCreateJournalPage({ id: 'hb', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J(CARDS)} }); window.wrizoCreateJournalPage({ id: 'pg', text: 'A page', source: 'page', origin: 'loose', createdAt: '${AT}' }); window.wrizoFlushNow(); true`);
      await ev("history.replaceState(null, '', '/?reorg=1#/page/hb'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box[data-box-id=\"two\"]')", { label: 'board', timeout: 25000 }).catch(() => {}); await sleep(2200);
      const two = await at('two'), one = await at('one'), wrap = await at('wrap'), who = await at('who'), where = await at('where');
      ok(`${tag} D1 the first of two paragraphs is the head, at 600, and the words are the same words`, !!two && two.head === 'The harbor' && two.weight === 600 && two.words === CARDS[0].text, two);
      ok(`${tag} D2 one paragraph has no head, and its first screen line is not strong`, !!one && one.head === null && !one.strong, one);
      ok(`${tag} D3 a first paragraph that turns over is the head whole`, !!wrap && wrap.head === LONG && wrap.weight === 600 && wrap.rows >= 2, wrap);
      ok(`${tag} D4 a person's and a place's name stand as heads, alone too`, !!who && who.head === 'Mara Quill' && who.weight === 600 && !!where && where.head === 'The Quay' && where.weight === 600, { who, where });
      // the Storyboard and the Timeline
      await ev("document.querySelector('.wz-view-words [data-view=\"storyboard\"]')?.click(); null"); await sleep(1500);
      const sb2 = await ev(read("document.querySelector('[data-sb-card=\"two\"] .board-sb-card-label')")), sb1 = await ev(read("document.querySelector('[data-sb-card=\"one\"] .board-sb-card-label')"));
      ok(`${tag} D6 on the Storyboard the same`, !!sb2 && sb2.head === 'The harbor' && sb2.weight === 600 && !!sb1 && sb1.head === null && !sb1.strong, { sb2, sb1 });
      await ev("document.querySelector('.wz-view-words [data-view=\"time\"]')?.click(); null"); if (!(await ev("!!document.querySelector('[data-timeline]')"))) { await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(400); await ev("[...document.querySelectorAll('[data-view=\"time\"]')].pop()?.click(); null"); } await sleep(1500);
      const tl = await ev("(() => { const n = (id) => { const e = document.querySelector(`[data-timeline-event=\"${id}\"] .wz-tl-name`); return e ? [e.textContent, Number(getComputedStyle(e).fontWeight)] : null; }; return { ev1: n('ev1'), ev2: n('ev2') }; })()");
      ok(`${tag} D7 on the Timeline a name with words under it is strong, a lone line is not`, !!tl.ev2 && tl.ev2[1] === 600 && !!tl.ev1 && tl.ev1[1] < 600, tl);
      // beside a Page
      await ev("history.replaceState(null, '', '/?reorg=1#/page/pg'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'page', timeout: 25000 }); await sleep(2000);
      await ev("window.wrizoSplit && window.wrizoSplit.open('pg', { entryId: 'hb' }); null"); await sleep(2500);
      await ev("document.querySelector('[data-split-asset] [data-view=\"open\"]')?.click(); null"); await sleep(1200);
      const b2 = await ev(read("document.querySelector('[data-split-asset] [data-split-box=\"two\"]')")), b1 = await ev(read("document.querySelector('[data-split-asset] [data-split-box=\"one\"]')"));
      ok(`${tag} D5 beside a Page the same`, !!b2 && b2.head === 'The harbor' && b2.weight === 600 && !!b1 && b1.head === null && !b1.strong, { b2, b1 });
      // a phone's width
      await app.emulateDpr(1, 390, 844); await ev("history.replaceState(null, '', '/?reorg=1#/page/hb'); null"); await app.reload(); await app.waitFor("!!document.querySelector('.board-box[data-box-id=\"two\"], [data-box-id=\"two\"]')", { label: 'phone', timeout: 25000 }).catch(() => {}); await sleep(2200);
      const ph = await ev(read("document.querySelector('[data-box-id=\"two\"]')"));
      ok(`${tag} D8 at a phone's width the same`, !!ph && ph.head === 'The harbor' && ph.weight === 600, ph);
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`CARD-HEAD-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
