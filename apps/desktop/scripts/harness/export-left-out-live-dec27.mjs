// EXPORT: NO FILE WITHOUT HER WORDS, IN THE WINDOW (Fable, Dec 27, 4:49 am: "if a ticked Section with words gave none to the file, the window says so in Before You Export, by its name, and does not write the file
// quietly"). A novel with a Dedication, sent As a Submission: a manuscript sets no Dedication, so her ticked words would be missing from it.
//   LO1  as a plain Word file it has all her words: written at the first press, and nothing is said
//   LO2  As a Submission: written at the first press, and Before You Export says quietly that the Dedication stays behind (Fable, Dec 27, 5:43: the manuscript's own rule is no loss)
//   LO3  that file has the chapters' words in it, and not the Dedication's
//   LO4  the Dedication unticked: nothing is said, and it is written at the first press
//   LO5  This Project's window writes her whole book at the first press, nothing said
// Run: node scripts/harness/export-left-out-live-dec27.mjs (from apps/desktop, after pnpm build:web)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };
const DED = 'For the keeper of the lamp, who waited.', ONE = 'The ferry left before the light came.', TWO = 'On the far shore a dog was waiting.';

/** A stored zip's files, by name, as text. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}
const wordsOf = (buf) => Array.from((unzip(buf)['word/document.xml']?.toString('utf8') ?? '').matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (m) => m[1]).join('');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Crossing'), p = W.wrizoCreateBinder('The Crossing', 'book', d.id); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'story' } });
      let n = 0; const mk = (id, name, text) => { n += 1; W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-27T00:00:0' + n + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: n, pageType: 'manuscript' }); W.wrizoPatchEntry(id, { pageSettings: { name, menuType: 'story' } }); };
      mk('n-ded', 'Dedication', ${J(DED)});
      mk('n-one', 'Chapter 1', ${J(ONE)});
      mk('n-two', 'Chapter 2', ${J(TWO)});
      return W.wrizoFlushNow(); })()`);
    const W = '[data-export-window]';
    const open = async () => {
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
      await ev("localStorage.setItem('wrizo-mode-page-n-one', 'drafting'); location.hash = '#/page/n-one'; null");
      await until("location.hash.includes('/page/n-one') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 45000);
      await sleep(1800);
      await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; null`);
      await app.keyCombo('e', { shift: true }); await sleep(900);
      return until(`!!document.querySelector('${W} [data-export-go]')`, 'the window', 15000);
    };
    const look = () => ev(`(() => { const w = document.querySelector('${W}'); if (!w) return null; const l = w.querySelector('[data-bx-line="leftOut"]'); return { left: l ? l.textContent : null, go: w.querySelector('[data-export-go]')?.textContent ?? null, head: w.querySelector('.wz-export-bx-head')?.textContent ?? null }; })()`);
    const out = async (wait = 2500) => {
      await ev('window.__blobs.length = 0; null');
      await press(`${W} [data-export-go]`, 400);
      const came = await until(`window.__blobs.some((b) => b.size > 500)`, 'written', wait);
      if (!came) return null;
      const got = await ev(`(async () => { const a = new Uint8Array(await window.__blobs.filter((b) => b.size > 500).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
      return Buffer.from(got || '', 'base64');
    };

    await open();
    await press(`${W} [data-export-way="docx"] .wz-export-pick`, 1500);
    const plain = await out(20000), one = await look();
    ok('LO1 as a plain Word file it has all her words: written at the first press, nothing said', !!plain && [DED, ONE, TWO].every((s) => wordsOf(plain).includes(s)) && one?.left === null, { one, has: plain && [DED, ONE, TWO].map((s) => wordsOf(plain).includes(s)) });
    await press(`${W} [data-switch="exportSubmission"]`, 1500);
    // SUPERSEDED (EXPORT, Dec 27; Fable, 5:43: "a Section left out by the manuscript's own rule is not `held`; say it in the quiet line instead"). As they stood, verbatim:
    //   const held = await out(6000), two = await look();
    //   ok('LO2 As a Submission: nothing written at the first press; Before You Export names the Dedication; the press reads "Export Anyway"', !held && /Dedication/.test(two?.left ?? '') && !/Chapter/.test(two?.left ?? '') && /Export Anyway/.test(two?.go ?? ''), { written: !!held, two });
    //   const anyway = await out(20000);
    //   ok('LO3 the second press writes it, with the chapters\' words in it', !!anyway && [ONE, TWO].every((s) => wordsOf(anyway).includes(s)) && !wordsOf(anyway).includes(DED), { written: !!anyway, has: anyway && [ONE, TWO, DED].map((s) => wordsOf(anyway).includes(s)) });
    const quiet = () => ev(`document.querySelector('${W} [data-bx-line="behind"]')?.textContent ?? null`);
    const anyway = await out(20000), two = await look(), said = await quiet();
    // SUCCESSOR (FIX, Jan 1: L138 takes "a" out of names, buttons and lists). The old line:
    //> ok('LO2 As a Submission: written at the first press, and Before You Export says quietly that the Dedication stays behind', !!anyway && two?.left === null && /Dedication/.test(said ?? '') && /Behind: a Manuscript Has Its Own Title Page/.test(said ?? '') && !/Chapter/.test(said ?? '') && !/Anyway/.test(two?.go ?? ''), { written: !!anyway, two, said });
    ok('LO2 As a Submission: written at the first press, and Before You Export says quietly that the Dedication stays behind', !!anyway && two?.left === null && /Dedication/.test(said ?? '') && /Behind: Manuscripts Have Their Own Title Page/.test(said ?? '') && !/Chapter/.test(said ?? '') && !/Anyway/.test(two?.go ?? ''), { written: !!anyway, two, said });
    ok('LO3 that file has the chapters\' words in it, and not the Dedication\'s', !!anyway && [ONE, TWO].every((s) => wordsOf(anyway).includes(s)) && !wordsOf(anyway).includes(DED), { has: anyway && [ONE, TWO, DED].map((s) => wordsOf(anyway).includes(s)) });
    await press(`${W} [data-export-part="n-ded"] input`, 1200);
    const three = await look(), without = await out(20000);
    ok('LO4 the Dedication unticked: nothing is said, and it is written at the first press', !!without && three?.left === null && !/Anyway/.test(three?.go ?? '') && !wordsOf(without).includes(DED), { three, written: !!without });
    await app.keyCombo('Escape', {}); await sleep(600);
    await open();
    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-project]')`, 'This Project', 15000);
    await press(`${W} [data-export-way="docx"] .wz-export-pick`, 1500);
    const book = await out(20000), five = await look();
    ok('LO5 This Project writes her whole book at the first press, nothing said', !!book && [DED, ONE, TWO].every((s) => wordsOf(book).includes(s)) && five?.left === null, { five, written: !!book });
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-LEFT-OUT-LIVE-DEC27 VERIFY: ${fails || count !== 5 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 5 ? 1 : 0;
