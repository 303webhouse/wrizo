// WHAT SHE CHOSE FROM AN EMPTY LINE UP INTO A WRITTEN ONE, TAKEN OUT (Fable, Dec 26; found by fix-draft-chunks-dec23, seed 11). Chosen from below (the anchor in an empty line, the caret's end inside the words above), Backspace and Delete take the
// words off the page and Chrome sends no `input` for it: the app never heard of it. It was put right by her next letter; on a long page (its lines kept in chunks) her next letters went nowhere until she clicked.
// The app takes out whatever is chosen across lines itself now, as Cut does (store/hiddenMarksEditing.ts).
//   CO1  a short page, chosen from below, Backspace and nothing more: what is saved is what she sees
//   CO2  a page kept in chunks, chosen from below, Backspace, and she writes on: every letter stands where her caret was
//   CO3  the same with Delete
//   CO4  Ctrl + Z brings all of it back
//   CO5  (control) the same choice made from above
//   CO6  (control) everything chosen, Backspace, and she writes: the page holds the new words alone
//   CO7  a letter typed over a choice made from below, on a page kept in chunks
//   CO9  the same through an input method (a word composed and kept)
//   CO8  a Card, chosen from below, Backspace and nothing more: what is saved is what she sees
// Run: node scripts/harness/chosen-lines-out-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 9;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got)?.slice(0, 800)}`}`); };
const HEAD = Array.from({ length: 14 }, (_, i) => `Line ${i + 1} of the harbor book.`).join('\n');
const TEXT = `${HEAD}\nShe kept the ledger, and why.\nqkih\n\n\n\n\n\n\nThe quay in the morning.\nThe end.`;
const A = TEXT.indexOf(' and why.'), B = TEXT.indexOf('qkih') + 6;   // from inside a line to the front of the second empty one (the second line of a chunk of four)
const OUT = TEXT.slice(0, A) + ' so' + TEXT.slice(B);
const ED = '.forward-only-editor';
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (k, vk, mods = 0) => { const p = { key: k, code: k.length === 1 ? 'Key' + k.toUpperCase() : k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mods }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(120); };
    // the words as the page shows them, and a choice made by places in them
    const IN = (sel) => `(() => { const ed = [...document.querySelectorAll(${J(sel)})].find((e) => !e.closest('.wz-letter-measure')); const walk = () => document.createTreeWalker(ed, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest('.md-eof-guard, .wz-seam') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      window.__words = () => { const w = walk(); let n, s = ''; while ((n = w.nextNode())) s += n.data; return s.replace(/\\u200b/g, ''); };
      const point = (p) => { const w = walk(); let n, acc = 0, last = null; while ((n = w.nextNode())) { if (p <= acc + n.data.length) return [n, p - acc]; acc += n.data.length; last = n; } return last ? [last, last.data.length] : [ed, 0]; };
      // the front of an empty row is the row itself, as a press or an arrow leaves it there
      const rowPoint = (p) => { const rows = [...ed.querySelectorAll('.wz-row')]; const before = window.__words().slice(0, p), line = before.split('\\n').length - 1, col = p - (before.lastIndexOf('\\n') + 1); const row = rows[line]; if (!row) return point(p); if (!row.textContent) return [row, 0]; const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let n, acc = 0; while ((n = w.nextNode())) { if (col <= acc + n.data.length) return [n, col - acc]; acc += n.data.length; } return [row, row.childNodes.length]; };
      window.__choose = (a, b) => { ed.focus({ preventScroll: true }); const x = rowPoint(a), y = rowPoint(b); getSelection().setBaseAndExtent(x[0], x[1], y[0], y[1]); return true; }; return true; })()`;
    const start = async () => {
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    };
    const page = async (id, chunk) => {
      await start();
      await ev(`window.wrizoCreateJournalPage(${J({ id, text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.__wzChunk = ${J(chunk)}; location.hash = '#/page/${id}'; null`);
      await app.waitFor(`!!document.querySelector('${ED} .wz-row') && !document.querySelector('.wz-splash')`, { label: 'the page in Draft', timeout: 30000 }); await sleep(1100); await ev(IN(ED));
    };
    const taken = async (a, b, key, vk) => { await ev(`window.__choose(${a}, ${b})`); await sleep(200); await press(key, vk); await sleep(250); await app.typeKeys(' so'); await sleep(350); return ev('window.__words()'); };
    await app.emulateDpr(1, 1366, 768);

    const saved = (id) => ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === '${id}'); return e ? (e.boxes ? e.boxes[0].text : e.text) : null; })()`);
    const CUT = TEXT.slice(0, A) + TEXT.slice(B), CH = { at: 8, size: 4 }, near = (t) => t?.slice(A - 24, A + 40);

    await page('co1', null); await ev(`window.__choose(${B}, ${A})`); await sleep(200); await press('Backspace', 8); await sleep(3200);
    const s1 = await saved('co1'), w1 = await ev('window.__words()');
    ok('CO1 chosen from below and taken out: what is saved is what she sees', w1 === CUT && s1 === CUT, { seen: near(w1), saved: near(s1) });
    await page('co2', CH); const chunks = await ev(`document.querySelectorAll('${ED} .wz-chunk').length`), two = await taken(B, A, 'Backspace', 8);
    ok('CO2 on a page kept in chunks her next letters stand where her caret was', chunks > 3 && two === OUT, { chunks, two: near(two) });
    for (let n = 0; n < 4; n++) await press('z', 90, 2); await sleep(200); const back = await ev('window.__words()');
    ok('CO4 Ctrl + Z brings all of it back', back === TEXT, { back: near(back) });
    await page('co3', CH); const three = await taken(B, A, 'Delete', 46);
    ok('CO3 the same with Delete', three === OUT, { three: near(three) });
    await page('co5', CH); const five = await taken(A, B, 'Backspace', 8);
    ok('CO5 (control) the same choice made from above', five === OUT, { five: near(five) });
    await page('co6', CH); const six = await taken(0, TEXT.length, 'Backspace', 8);
    ok('CO6 (control) everything chosen: the page holds the new words alone', six.trim() === 'so', { six });
    await page('co7', CH); await ev(`window.__choose(${B}, ${A})`); await sleep(200); await app.typeKeys(' so'); await sleep(350); const seven = await ev('window.__words()');
    ok('CO7 letters typed over a choice made from below stand', seven === OUT, { seven: near(seven) });

    await page('co9', CH); await ev(`window.__choose(${B}, ${A})`); await sleep(200); await app.ime(' so'); await sleep(200); await app.typeKeys('x'); await sleep(350); const nine = await ev('window.__words()');
    ok('CO9 a word composed over a choice made from below stands, and what follows it', nine === TEXT.slice(0, A) + ' sox' + TEXT.slice(B), { nine: near(nine) });

    await start();
    const CARD = 'She kept the ledger, and why.\nqkih\n\n\n\n\nThe quay.', a = CARD.indexOf(' and why.'), b = CARD.indexOf('\n\nThe quay') + 1;
    // SUCCESSOR (FIX, Jan 1: L137, a note's first line is its name, in its own field; the seed gets a name line over the words the case works on). The old line:
    //> await ev(`window.wrizoCreateJournalPage({ id: 'co6b', text: 'Cards', pageType: 'board', createdAt: '2026-05-01T00:00:00.000Z', source: 'page', origin: 'loose', boxes: ${J([{ id: 'c1', kind: 'text', x: 0.1, y: 0.2, w: 0.3, h: 0.3, z: 1, text: CARD, updatedAt: '2026-05-01T00:00:00.000Z' }])} }); window.wrizoFlushNow(); location.hash = '#/page/co6b'; null`);
    await ev(`window.wrizoCreateJournalPage({ id: 'co6b', text: 'Cards', pageType: 'board', createdAt: '2026-05-01T00:00:00.000Z', source: 'page', origin: 'loose', boxes: ${J([{ id: 'c1', kind: 'text', x: 0.1, y: 0.2, w: 0.3, h: 0.3, z: 1, text: 'The ledger\n' + CARD, updatedAt: '2026-05-01T00:00:00.000Z' }])} }); window.wrizoFlushNow(); location.hash = '#/page/co6b'; null`);
    await app.waitFor("!!document.querySelector('[data-box-id=\"c1\"]') && !document.querySelector('.wz-splash')", { label: 'the Card', timeout: 25000 }); await sleep(1300);
    const p = await ev("(() => { const r = document.querySelector('[data-box-id=\"c1\"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 20 }; })()");
    await app.doubleClick(p.x, p.y); await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'the opened Card', timeout: 15000 }); await sleep(700); await ev(IN('.board-popup-editor'));
    await ev(`window.__choose(${b}, ${a})`); await sleep(200); await press('Backspace', 8); await sleep(3200); const w8 = await ev('window.__words()'), s8 = await saved('co6b');
    // SUCCESSOR (FIX, Jan 1: L137, a note's first line is its name, in its own field; the seed gets a name line over the words the case works on). The old line:
    //> ok('CO8 in a Card: what is saved is what she sees', w8 === CARD.slice(0, a) + CARD.slice(b) && s8 === w8, { seen: w8, saved: s8 });
    ok('CO8 in a Card: what is saved is what she sees', w8 === CARD.slice(0, a) + CARD.slice(b) && s8 === 'The ledger\n' + w8, { seen: w8, saved: s8 });
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 400)); }
console.log(`CHOSEN-LINES-OUT-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
