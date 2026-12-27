// WHAT IS HERS BY NAME STANDS FIRST, LIVE (PRESETS-B; Fable, Dec 26, 11:18 pm: "a poet with twelve Pages called 'Poem for ...' who types poem looks for one of the twelve"). Machina, 1366 x 768, Ctrl + K.
//   H1  her Pages named so stand first, the kind of writing right under them, then our tools, then lines out of her Pages
//   H2  Enter opens the first row: her Page
//   H3  where nothing of hers is named so, the kind still stands first, above a line of hers
// Run:  node apps/desktop/scripts/harness/find-hers-first-dec27.mjs   (on the runner; a box turn on this machine)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout }); return true; } catch { return false; } };
    const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(450); };
    const ask = async (q) => { await app.keyCombo('k'); await sleep(800); await app.typeKeys(q); await sleep(600); return ev("[...document.querySelectorAll('[data-find-row]')].map((e) => ({ key: e.getAttribute('data-find-row'), text: e.innerText.replace(/\\s+/g, ' ').trim() }))"); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`(() => { const at = (d) => '2026-04-0' + d + 'T09:00:00.000Z';
      const page = (id, text, d) => window.wrizoCreateJournalPage({ id, text, createdAt: at(d), source: 'page', origin: 'loose' });
      page('hf-ana', 'Poem for Ana\\n\\nThe tide came in twice.', 1); page('hf-ben', 'Poem for Ben\\n\\nA kettle, and rain.', 2);
      page('hf-mon', 'Monday\\n\\nI read a poem on the bus, and later a eulogy in the paper.', 3); page('hf-here', 'Somewhere else.', 4);
      window.wrizoFlushNow(); return null; })()`);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/hf-here'); null");
    await app.reload();
    await soft("!!document.querySelector('.forward-only-editor')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);

    const poem = await ask('poem');
    const at = (test) => poem.map((r, i) => (test(r) ? i : -1)).filter((i) => i >= 0);
    const hers = at((r) => /^page-/.test(r.key) && /Poem for/.test(r.text)), kinds = at((r) => /^preset-/.test(r.key)), lines = at((r) => /on the bus/.test(r.text));
    const tools = at((r) => !/^(page|preset|section|board|person|project|paper|tag)-/.test(r.key) && !/on the bus/.test(r.text) && r.key !== 'see-all');
    ok('H1 her Pages named so stand first, the kind right under them, then our tools, then lines out of her Pages',
      J(hers) === J([0, 1]) && kinds[0] === 2 && poem[2].key === 'preset-preset-poem' && lines.length === 1 && lines[0] > Math.max(...kinds, ...tools), { poem, hers, kinds, tools, lines });
    await app.key('Enter'); await sleep(1500);
    const hash = await ev('location.hash');
    ok('H2 Enter opens the first row: her Page', /hf-(ana|ben)/.test(hash), { hash });
    await ev("history.replaceState(null, '', '/?reorg=1#/page/hf-here'); null"); await app.reload();
    await soft("!!document.querySelector('.forward-only-editor')", 20000); await soft("!document.querySelector('.wz-splash')", 15000); await sleep(900);
    const eulogy = await ask('eulogy'); await esc();
    const line = eulogy.findIndex((r) => /on the bus/.test(r.text));
    ok('H3 where nothing of hers is named so, the kind still stands first, above a line of hers', eulogy[0]?.key === 'preset-preset-eulogy' && line > 0, { eulogy });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`FIND-HERS-FIRST-DEC27 VERIFY: ${fails || count !== 3 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, 3 expected`);
process.exitCode = fails || count !== 3 ? 1 : 0;
