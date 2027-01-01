// AN OPENED CARD GIVES HER WORDS THEIR ROOM (Fable, Dec 26, from the walk of L127: in Nomad a person's words stood one letter to a line, for one rule had made every opened Card 520 wide, the ones with a list of fields too; every check of the Card was green, for they
// read the order of things and not their width). All four looks, at 1366 and at 2560: a person with a face, a person without, a place, an event, a Card of words, a picture (whose Card is wider still).
//   CR  her words have at least 260 px, no line of theirs is one letter, and nothing in the Card runs out of it
// Run: node scripts/harness/card-room-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 700)}`}`); };
const card = (id, text, n, more = {}) => ({ id, kind: 'text', text, x: 0.05 + (n % 3) * 0.3, y: 0.04 + Math.floor(n / 3) * 0.16, w: 0.24, h: 0.1, z: n + 1, updatedAt: AT, ...more });
const PORTRAIT = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="100"><rect width="80" height="100" fill="teal"/></svg>';
const CARDS = [['person-face', card('cr-face', 'Maren Oake\nHarbormaster of Varn. Counts every hull twice, and writes the second number down.', 0, { cardKind: 'person', fields: { portrait: PORTRAIT, born: 'Ledger 391' } })],
  ['person', card('cr-person', 'Jory Oake\nMaren’s brother. Sails the salt barges and is never where he said.', 1, { cardKind: 'person', fields: { born: 'Ledger 389' } })],
  ['place', card('cr-place', 'The Salt Stair\nNine steps down to the water at the end of the quay.', 2, { cardKind: 'place', fields: {} })],
  ['event', card('cr-event', 'The flood\nLow Hallow goes under. Varn takes its people in.', 3, { cardKind: 'event', fields: { when: 'Ledger 398' } })],
  ['words', card('cr-words', 'The Ledger\nTwo numbers a night, one of them hers.', 4)],
  ['picture', card('cr-picture', 'The quay in the rain, from the third stair.', 5, { file: 'file:none', w: 0.2 })]];
// SUCCESSOR (FIX, Jan 1: L137, the note window's tabs stand outside its left edge on purpose). The old line:
//> const out = [...d.querySelectorAll('button, input, select, dt, dd, .wz-cf-panel li')].filter((x) => x.offsetWidth && (x.getBoundingClientRect().right > b.right + 1 || x.getBoundingClientRect().left < b.left - 1)).slice(0, 4).map((x) => x.className.toString().slice(0, 40) + ':' + Math.round(x.getBoundingClientRect().right - b.right));
const READ = `(() => { const e = document.querySelector('.board-popup-editor'); if (!e) return null; const d = e.closest('[role=dialog]'), r = e.getBoundingClientRect(), b = d.getBoundingClientRect(), s = getComputedStyle(e);
  const g = document.createRange(); g.selectNodeContents(e); const tops = new Set([...g.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top)));
  const out = [...d.querySelectorAll('button, input, select, dt, dd, .wz-cf-panel li')].filter((x) => x.offsetWidth && !x.closest('.wz-nw-tabs') && (x.getBoundingClientRect().right > b.right + 1 || x.getBoundingClientRect().left < b.left - 1)).slice(0, 4).map((x) => x.className.toString().slice(0, 40) + ':' + Math.round(x.getBoundingClientRect().right - b.right));
  return { words: Math.round(r.width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)), card: Math.round(b.width), lines: tops.size, letters: e.innerText.replace(/\\s/g, '').length, out }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) for (const [w, h] of [[1366, 768], [2560, 1250]]) {
      const id = `cr-${theme}-${w}`;
      await app.emulateDpr(1, w, h); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'app', timeout: 25000 });
      await ev(`window.wrizoTheme?.set('${theme}'); window.wrizoCreateJournalPage({ id: '${id}', text: 'People', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J(CARDS.map(([, c]) => c))} }); window.wrizoFlushNow?.(); null`); await sleep(1600);
      await ev(`history.replaceState(null, '', '/#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box')", { label: 'board', timeout: 25000 }); await sleep(1500);
      const got = {};
      for (const [name, c] of CARDS) {
        const at = await ev(`(() => { const e = document.querySelector('.board-box[data-box-id="${c.id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(24, r.height / 2)) }; })()`);
        if (at) { await app.doubleClick(at.x, at.y); await sleep(900); }
        got[name] = await ev(READ); await app.key('Escape'); await sleep(700);
      }
      // SUCCESSOR (FIX, Jan 1: L137 draws the note window at one width, 720, picture or not). The old line:
      //> const bad = Object.entries(got).filter(([k, g]) => !g || g.words < 260 || g.letters / Math.max(1, g.lines) < 9 || g.out.length || (k === 'picture' && g.card < 900));
      const bad = Object.entries(got).filter(([k, g]) => !g || g.words < 260 || g.letters / Math.max(1, g.lines) < 9 || g.out.length || (k === 'picture' && g.card < 720));
      ok(`[${theme} ${w}] CR her words have their room on every kind of Card`, bad.length === 0, { bad, got });
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`CARD-ROOM-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
