// A PAGE MADE IN THIS VISIT IS KNOWN TO FIND (NOMAD's screenplay from the keyboard, Dec 26). A Page has its own address from its first word on, by history.replaceState, which the router never hears: Find or Do went on reading /page/new, so on
// whatever she had just made Ctrl + F and Ctrl + H were the browser's own, and Ctrl + K offered no tool that belongs to a Page, till she left it or loaded the app again. Machina and Nomad, a Page and a script, from New, no reload.
//   B1  Ctrl + F on a Page just made and written opens Search with the keyboard in its field; what she types next is in the field, and her words are as they were
//   B2  the same on a script
//   B3  Ctrl + H opens Replace there
//   B4  Ctrl + K offers the tools of the Page she is on: Footnote on a Page, Rename Everywhere on a script
//   B6  a note made there by Alt + J is that Page's
//   B5  control: after a reload, at the same address, the same
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 800)}`}`); };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout }); return true; } catch { return false; } };
    const esc = async (wait = 700) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(wait); };
    const WORDS = "(() => { const s = [...document.querySelectorAll('.script-el[data-doc-index]')]; return s.length ? s.map((e) => e.textContent).join('|') : document.querySelector('.forward-only-editor')?.innerText.replace(/\\s+/g, ' ').trim() ?? null; })()";
    const back = () => ev("(document.querySelector('.script-el-active') ?? document.querySelector('.forward-only-editor'))?.focus(); null");
    const rows = async (q) => { await app.keyCombo('k'); await sleep(800); await app.typeKeys(q); await sleep(500); const r = await ev("[...document.querySelectorAll('[data-find-row]')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())"); await esc(400); await back(); await sleep(200); return r; };
    const search = async (q) => { await back(); await sleep(200); const was = await ev(WORDS); await app.keyCombo('f'); await sleep(900); await app.typeKeys(q); await sleep(500); const o = await ev("({ field: !!document.activeElement?.matches?.('[data-search-q]'), q: document.querySelector('[data-search-q]')?.value ?? null })"); const same = (await ev(WORDS)) === was; await esc(); return { ...o, same }; };
    await app.emulateDpr(1, 1366, 768);
    for (const theme of ['machina', 'nomad']) for (const kind of ['blank', 'script']) {
      const tag = `[${theme} ${kind === 'blank' ? 'Page' : 'script'}]`; await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`); await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); await sleep(1800);
      await app.keyCombo('k'); await sleep(800); await app.typeKeys('new'); await sleep(500); await app.key('Enter'); await soft("!!document.querySelector('[data-new-window]')"); await sleep(500); await ev(`document.querySelector('[data-new-tile="${kind}"]')?.click(); null`); await soft("!!document.querySelector('.forward-only-editor, .script-el-active')"); await sleep(1800); await back(); await sleep(200);
      if (kind === 'blank') { await app.typeKeys('The bell rang once. Then the bell held. '); await esc(1200); await ev("document.querySelector('.desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null"); await sleep(900); } else { await app.typeKeys('int. bell tower - night\n'); await app.typeKeys('The bell rang once.'); } await sleep(1500);
      const at = await ev("[location.hash, document.querySelector('.desk-mode-tab[aria-selected=true]')?.textContent.trim()]"), a = await search('bell');
      ok(`${tag} ${kind === 'blank' ? 'B1' : 'B2'} Ctrl + F on what she has just made opens Search, and her words are untouched`, !/new/.test(at[0]) && a.field && a.q === 'bell' && a.same, { at, a });
      await back(); await sleep(150); const was = await ev(WORDS); await app.keyCombo('h'); await sleep(1000); const h = await ev("[!!document.querySelector('[data-replace-with], [data-search-with], .reorg-search-replace, [data-search-replace]'), !!document.activeElement?.matches?.('input')]"), same = (await ev(WORDS)) === was; await esc(); await back(); await sleep(200);
      ok(`${tag} B3 Ctrl + H opens Replace there`, h[1] && same, { h, same });
      const q = kind === 'blank' ? 'footnote' : 'rename', want = kind === 'blank' ? /^Footnote/ : /^Rename Everywhere/, r1 = await rows(q);
      ok(`${tag} B4 Ctrl + K offers the tools of the Page she is on`, r1.some((x) => want.test(x)), r1);
      await back(); await sleep(150); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'j', code: 'KeyJ', windowsVirtualKeyCode: 74, modifiers: 1 }); await sleep(900); await app.typeKeys('Who bought the rope?'); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: 2 }); await sleep(900); const id = at[0].split('/').pop(), n = await ev("window.wrizoFlushNow?.(), JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => JSON.stringify(e).includes('Who bought the rope?')))");
      ok(`${tag} B6 a note made there by Alt + J is that Page's`, n.includes('Who bought') && n.includes(id), { id, n: n.slice(0, 500) });
      await app.reload(); await soft("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor, .script-el')", 25000); await sleep(2000); const c = await search('bell'), r2 = await rows(q);
      ok(`${tag} B5 control: the same after a reload`, c.field && c.q === 'bell' && c.same && r2.some((x) => want.test(x)), { c, r2 });
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`BORN-PAGE-FIND-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
