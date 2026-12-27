// EXPORT: ONE PLAY, ONE KIND OF FILE (Fable, Dec 27, 5:43 and 6:00 am: "if any Section of a Page is a script, its Export window is the script's, whichever Section is open").
//   OP1  a Page of a notes Section and a scene: on the notes Section the window is the script's (PDF of the script, Fountain, Final Draft; no Word)
//   OP2  on the scene it is the same window, with PDF of This Page besides (from the notes Section that would be another Section's file)
//   OP3  a Page of prose Sections only keeps the Page's window (Word, no Final Draft)
// Red without it: OP1. Run: node scripts/harness/export-one-play-live-dec27.mjs (from apps/desktop, after pnpm build:web)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Harbor'), play = W.wrizoCreateBinder('Night Ferry', 'essay', d.id, 'academic'), book = W.wrizoCreateBinder('Tide Notes', 'essay', d.id, 'academic');
      const mk = (id, pid, i, name, extra) => { W.wrizoCreateJournalPage({ id, createdAt: '2026-12-27T00:00:0' + (i + 1) + '.000Z', origin: 'project', source: 'page', projectId: pid, orderIndex: i, ...extra }); W.wrizoPatchEntry(id, { pageSettings: { name } }); };
      mk('np', play.id, 0, 'Notes', { text: 'The ferry is a character too.', pageType: 'manuscript' });
      mk('sc', play.id, 1, 'The Crossing', { text: 'INT. FERRY - NIGHT\\n\\nThe deck is empty.', pageType: 'script' });
      mk('pa', book.id, 0, 'Low Water', { text: 'The tide had gone out.', pageType: 'manuscript' });
      mk('pb', book.id, 1, 'The Bell', { text: 'A bell rang once.', pageType: 'manuscript' });
      return W.wrizoFlushNow(); })()`);

    const W = '[data-export-window]';
    const open = async (id, ready) => {
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
      await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
      await until(`location.hash.includes('/page/${id}') && !!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, 'the page', 45000);
      await sleep(1800);
      await app.keyCombo('e', { shift: true }); await sleep(900);
      const up = await until(`!!document.querySelector('${W} [data-export-go]')`, 'the window', 15000);
      return { up, ways: await ev(`[...document.querySelectorAll('${W} [data-export-way]')].map((w) => w.getAttribute('data-export-way'))`) };
    };

    const a = await open('np', '.forward-only-editor');
    ok('OP1 a notes Section of a play: the window is the script\'s', a.up && a.ways.includes('pdf-script') && a.ways.includes('fountain') && a.ways.includes('fdx') && !a.ways.includes('docx'), a);
    const b = await open('sc', '.script-sheet .script-el');
    // SUPERSEDED (Dec 27, 6:15): from a prose Section "PDF · This Page" would be a file of the scene, which she is not on, so it is not offered there
    //> ok('OP2 the scene: the same window', b.up && J(b.ways) === J(a.ways), { a, b });
    ok('OP2 the scene: the same window, with PDF of This Page besides', b.up && J(b.ways.filter((w) => w !== 'pdf-page')) === J(a.ways) && b.ways.includes('pdf-page') && !a.ways.includes('pdf-page'), { a, b });
    const c = await open('pa', '.forward-only-editor');
    ok('OP3 a Page of prose only keeps the Page\'s window', c.up && c.ways.includes('docx') && !c.ways.includes('fdx'), c);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-ONE-PLAY-LIVE-DEC27 VERIFY: ${fails || count !== 3 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 3 ? 1 : 0;
