// EXPORT: ONE PLAY, ONE KIND OF FILE (Fable, Dec 27, 5:43 and, correcting it, 6:10: "the script's window, where the script Sections hold at least as many of her words as the prose ones ... With no words yet:
// where there are at least as many script Sections as prose ones. Otherwise the Page's window, from every Section, the one written as a script too. One window for a Page, whichever Section is open").
//   OP1  a play (a scene longer than its notes): on the notes Section the window is the script's (PDF of the script, Fountain, Final Draft; no Word)
//   OP2  on the scene it is the same window, with PDF of This Page besides (from the notes Section that would be another Section's file)
//   OP3  a Page of prose Sections only keeps the Page's window (Word, no Final Draft)
//   OP4  a novel of two chapters and one short script Section: Word is offered from all three, and the Word file holds the prose
//   OP5  a Page with no words yet, one Section of each kind: the script's window
// Red without it: OP1 (on the tree before "one play"); OP4 (on the tree of the first rule, any script Section). Run: node scripts/harness/export-one-play-live-dec27.mjs (from apps/desktop, after pnpm build:web)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };

const ONE = 'The tide had gone out before anyone woke, and the boats lay on their sides in the mud.', TWO = 'A bell rang once from the headland, and the whole harbor seemed to hold its breath.';
/** A stored zip's files, by name. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}
const wordsOf = (buf) => ((unzip(buf)['word/document.xml']?.toString('utf8') ?? '').match(/<w:p[ >][\s\S]*?<\/w:p>/g) ?? []).map((p) => Array.from(p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (m) => m[1]).join('')).join(' ');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Harbor'), of = (t) => W.wrizoCreateBinder(t, 'essay', d.id, 'academic'), play = of('Night Ferry'), book = of('Tide Notes'), novel = of('The Long Night'), bare = of('Blank Stage');
      const mk = (id, pid, i, name, extra) => { W.wrizoCreateJournalPage({ id, createdAt: '2026-12-27T00:00:0' + (i + 1) + '.000Z', origin: 'project', source: 'page', projectId: pid, orderIndex: i, ...extra }); W.wrizoPatchEntry(id, { pageSettings: { name } }); };
      mk('np', play.id, 0, 'Notes', { text: 'The ferry is a character too.', pageType: 'manuscript' });
      mk('sc', play.id, 1, 'The Crossing', { text: 'INT. FERRY - NIGHT\\n\\nThe deck is empty. A rope swings against the rail, and the engine hums under everything.', pageType: 'script' });
      mk('pa', book.id, 0, 'Low Water', { text: 'The tide had gone out.', pageType: 'manuscript' });
      mk('pb', book.id, 1, 'The Bell', { text: 'A bell rang once.', pageType: 'manuscript' });
      mk('n1', novel.id, 0, 'Chapter One', { text: ${J(ONE)}, pageType: 'manuscript' });
      mk('n2', novel.id, 1, 'Chapter Two', { text: ${J(TWO)}, pageType: 'manuscript' });
      mk('ns', novel.id, 2, 'At the Hut', { text: 'INT. HUT - DAY\\n\\nShe waits.', pageType: 'script' });
      mk('bn', bare.id, 0, 'Notes', { text: '', pageType: 'manuscript' });
      mk('bs', bare.id, 1, 'Scene', { text: '', pageType: 'script' });
      return W.wrizoFlushNow(); })()`);

    const W = '[data-export-window]';
    const open = async (id, ready) => {
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
      await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
      await until(`location.hash.includes('/page/${id}') && !!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, 'the page', 45000);
      await sleep(1800);
      await ev("window.__blobs = []; if (!window.__spy) { window.__spy = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob) window.__blobs.push(b); return real(b); }; } null");
      await app.keyCombo('e', { shift: true }); await sleep(900);
      const up = await until(`!!document.querySelector('${W} [data-export-way]')`, 'the window', 15000);
      return { up, ways: await ev(`[...document.querySelectorAll('${W} [data-export-way]')].map((w) => w.getAttribute('data-export-way'))`) };
    };
    const script = (r) => r.up && r.ways.includes('pdf-script') && r.ways.includes('fountain') && r.ways.includes('fdx') && !r.ways.includes('docx');
    const pages = (r) => r.up && r.ways.includes('docx') && !r.ways.includes('fdx');

    const a = await open('np', '.forward-only-editor');
    ok('OP1 a notes Section of a play: the window is the script\'s', script(a), a);
    const b = await open('sc', '.script-sheet .script-el');
    // SUPERSEDED (Dec 27, 6:15): from a prose Section "PDF · This Page" would be a file of the scene, which she is not on, so it is not offered there
    //> ok('OP2 the scene: the same window', b.up && J(b.ways) === J(a.ways), { a, b });
    ok('OP2 the scene: the same window, with PDF of This Page besides', b.up && J(b.ways.filter((w) => w !== 'pdf-page')) === J(a.ways) && b.ways.includes('pdf-page') && !a.ways.includes('pdf-page'), { a, b });
    const c = await open('pa', '.forward-only-editor');
    ok('OP3 a Page of prose only keeps the Page\'s window', pages(c), c);

    const n1 = await open('n1', '.forward-only-editor'), n2 = await open('n2', '.forward-only-editor'), ns = await open('ns', '.script-sheet .script-el');
    let held = '';
    if (pages(ns)) {
      await ev(`(document.querySelector('${W} [data-export-way="docx"] .wz-export-pick')?.click(), null)`); await sleep(1200);
      await ev(`(window.__blobs.length = 0, document.querySelector('${W} [data-export-go]')?.click(), null)`);
      if (await until('window.__blobs.some((x) => x.size > 500)', 'the Word file', 20000)) {
        const got = await ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.size > 500).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()");
        held = wordsOf(Buffer.from(got, 'base64'));
      }
    }
    ok('OP4 a novel with one short script Section: Word from all three, and the Word file holds the prose', pages(n1) && pages(n2) && pages(ns) && held.includes(ONE) && held.includes(TWO), { n1, n2, ns, held: held.slice(0, 200) });

    const e = await open('bn', '.forward-only-editor');
    ok('OP5 no words yet, one Section of each kind: the script\'s window', script(e), e);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-ONE-PLAY-LIVE-DEC27 VERIFY: ${fails || count !== 5 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 5 ? 1 : 0;
