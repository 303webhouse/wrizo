// A CARD OF WORDS NEVER SCROLLS (Fable, Dec 22, 3:56 and 6:51 pm): a Card grows to its words' scrollHeight, which leaves out the Card's own border, so its words stood 2 px taller than their room and every
// grown Card drew a scroll bar as a dark line down its right edge - and the first turn of the wheel over it was lost to the Card. Scroll bars DRAWN (no --hide-scrollbars); Machina, Arbor and Flux
// (Nomad is NOMAD's: its Cards open a line short of their words, so the mend leaves them scrolling - N below):
//   B  no bar on any Card of words that fits (a grown one, a hand-sized one)
//   W  the first wheel turn over a Card moves the Board, and again over the next Card
//   S  no Card's size changes: opening the Board saves nothing, and each grown Card still stands at its words' own height
//   P  a placed Page (a pin) with room for its words draws no bar either
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const THEMES = ['plateau', 'machina', 'flux', 'nomad'];   // nomad is read for N only
const LONG = 'The harbour was full of boats and nobody would say why the lanterns burned all night along the quay, or who had written the note about the salt on the coats.';
const card = (id, x, y, text, extra = {}) => ({ id, kind: 'text', text, x, y, w: 0.22, h: 0.01, z: 1, ...extra });
const BOXES = [
  card('cl-1', 0.04, 0.02, LONG), card('cl-2', 0.3, 0.02, 'Ilse cannot swim.\nNobody in Corrow knows.'), card('cl-3', 0.56, 0.02, `${LONG} ${LONG}`),
  card('cl-4', 0.04, 0.3, 'One line.'), card('cl-hand', 0.3, 0.3, 'A Card she sized by hand, with room to spare.', { h: 0.16, sizedByHand: true }),
  card('cl-low', 0.56, 0.9, LONG), card('cl-lower', 0.04, 1.4, LONG),
];
const CARDS = `(() => [...document.querySelectorAll('.board-box[data-kind="text"]')].map((b) => { const t = b.querySelector(':scope > .board-text'); if (!t) return null; const c = getComputedStyle(t); const r = b.getBoundingClientRect(); const tr = t.getBoundingClientRect();
  return { id: b.getAttribute('data-box-id'), bar: t.offsetWidth - t.clientWidth - parseFloat(c.borderLeftWidth) - parseFloat(c.borderRightWidth), h: Math.round(r.height), sh: t.scrollHeight, ch: t.clientHeight, x: tr.left + tr.width / 2, y: tr.top + tr.height / 2, seen: tr.top >= 0 && tr.bottom <= innerHeight }; }).filter(Boolean))()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    for (const theme of THEMES) {
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
      await ev(`(() => { const W = window; if (${q(theme)} !== 'nomad') W.wrizoTheme.set(${q(theme)});
        W.wrizoCreateJournalPage({ id: 'cl-board', text: 'Board', pageType: 'board', boxes: ${q(BOXES)}, createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null });
        W.wrizoCreateJournalPage({ id: 'cl-page', text: 'The night ferry\\nShe waits on the slip.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoPinPageToBoard('cl-page', 'cl-board', { display: true, x: 0.8 }); W.wrizoFlushNow(); return true; })()`);
      if (theme === 'nomad') await ev("localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); null");
      await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/cl-board'); null`);
      const stored0 = () => ev("(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'cl-board'); return e ? JSON.stringify(e.boxes) : null; })()");
      await app.reload();
      await app.waitFor(`document.querySelectorAll('.board-box[data-kind="text"] > .board-text').length >= ${BOXES.length}`, { label: `${theme} board`, timeout: 25000 }).catch(() => {});
      await sleep(2500);
      // the canvas draws in: measure only once it stands at its full width, the same over two reads (Fable, Dec 22, 7:59: Flux read 133 for 132 on a slower machine)
      for (let i = 0, last = -1; i < 40; i += 1) { const w = await ev("Math.round(document.querySelector('.board-canvas-wrap')?.getBoundingClientRect().width || 0)"); if (w > 0 && w === last) break; last = w; await sleep(400); }
      const seeded = await stored0();
      const stored = () => ev("(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'cl-board'); return e ? JSON.stringify(e.boxes) : null; })()");
      const cards = await ev(CARDS);
      const worn = await ev("document.documentElement.getAttribute('data-theme')");
      if (theme === 'nomad') {
        const flow = await ev("[...document.querySelectorAll('.board-box[data-kind=text] > .board-text')].map((t) => [getComputedStyle(t).overflowY, t.scrollHeight - t.clientHeight])");
        ok('N [nomad] the mend does not reach Nomad: its Cards still scroll, so no word is cut off', worn === 'nomad' && flow.length >= BOXES.length && flow.every(([o]) => o === 'auto'), flow);
        continue;
      }
      ok(`B [${theme}] no bar on any Card of words`, worn === theme && cards.length >= BOXES.length && cards.every((c) => c.bar === 0), { worn, bars: cards.filter((c) => c.bar !== 0).map((c) => [c.id, c.bar, c.sh, c.ch]) });
      const boxesAt = seeded;
      // the wheel: over a grown Card in view, then over the next
      const turns = [];
      for (const id of ['cl-1', 'cl-3']) {
        await ev("document.querySelector('.board-canvas-wrap').scrollTop = 0; null");
        await sleep(300);
        const c = (await ev(CARDS)).find((x) => x.id === id);
        if (!c) { turns.push({ id, missing: true }); continue; }
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(c.x), y: Math.round(c.y), buttons: 0, pointerType: 'mouse' });
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(c.x), y: Math.round(c.y), deltaX: 0, deltaY: 120, pointerType: 'mouse' });
        await sleep(600);
        turns.push({ id, board: await ev("document.querySelector('.board-canvas-wrap').scrollTop"), card: await ev(`document.querySelector('.board-box[data-box-id="${id}"] > .board-text').scrollTop`) });
      }
      ok(`W [${theme}] the first wheel turn over a Card moves the Board, and again over the next`, turns.every((t) => !t.missing && t.board > 20 && t.card === 0), turns);
      const grown = cards.filter((c) => c.id !== 'cl-hand');
      const pins = await ev("(() => [...document.querySelectorAll('.board-box[data-kind=page-pin] > .board-text')].map((t) => { const c = getComputedStyle(t); return { bar: t.offsetWidth - t.clientWidth - parseFloat(c.borderLeftWidth) - parseFloat(c.borderRightWidth), over: t.scrollHeight - t.clientHeight }; }))()");
      ok(`P [${theme}] a placed Page with room for its words draws no bar`, pins.length >= 1 && pins.every((p) => p.bar === 0), pins);
      ok(`S [${theme}] no Card's size changes: opening saves nothing, and each grown Card stands at its words' height`, boxesAt === await stored() && (boxesAt || '').includes(JSON.stringify(BOXES[0])) && grown.every((c) => Math.abs(c.h - c.sh) <= 1), { saved: (boxesAt || '').includes(JSON.stringify(BOXES[0])), h: grown.map((c) => [c.id, c.h, c.sh]) });
      console.log(`INFO ${theme} cards ${JSON.stringify(cards.map((c) => [c.id, c.h]))}`);
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `CARD-LINE-DEC22 VERIFY: FAIL - ${fails}/${count}` : `CARD-LINE-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
