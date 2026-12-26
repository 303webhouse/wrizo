// CTRL + S (Fable, Dec 25; components/SaveKey.tsx). Every writer's hand knows it, and it brought the browser's own "Save page as". Whatever is still waiting is saved at once, and one quiet line says so.
//   K1  a Page: the key is the app's, what she typed a moment ago is stored at once, "Saved" is said, and her caret and the page stay where they are
//   K2  a screenplay: the same
//   K3  the Shelf, where nothing waits: the browser's window does not come
//   K4  a plain s is a letter, and Ctrl + Shift + S is left alone
// Run: node scripts/harness/save-key-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const STORED = (id) => `new Promise((r) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => { const g = o.result.transaction('journalEntries').objectStore('journalEntries').get('${id}'); g.onsuccess = () => r(J2(g.result)); }; const J2 = (e) => (e?.script?.scenes ? e.script.scenes.flatMap((s) => [s.heading, ...s.body]).map((x) => x.text).join(' / ') : e?.text ?? ''); })`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 9000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    for (const [theme, name] of [['machina', 'Machina'], ['nomad', 'Nomad']]) {
      try {
        await app.emulateDpr(1, 1366, 768);
        await ev("location.hash = '#/'; true"); await sleep(200);
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', '${theme}'); true`);
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
        await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z'; W.wrizoCreateJournalPage({ id: 'sk', text: 'Maren counted what was floating.', createdAt: now, source: 'page', origin: 'loose', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-sk', 'drafting');
          W.wrizoCreateJournalPage({ id: 'sk-script', text: 'INT. HARBOR - NIGHT', createdAt: now, source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('sk-script', { script: { v: 1, scenes: [{ id: 'sk-0', heading: { id: 'sk-0', t: 'scene', text: 'INT. HARBOR - NIGHT' }, body: [{ id: 'sk-1', t: 'action', text: 'Maren counts the ropes.' }] }] } }); W.wrizoFlushNow(); return true; })()`);
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
        // what came of the last press: whether the app took it
        await ev("(() => { window.__s = []; window.addEventListener('keydown', (e) => { const k = e.key; if (k.toLowerCase() === 's') setTimeout(() => window.__s.push(e.defaultPrevented), 0); }, true); return true; })()");
        const chord = async (shift = false) => { await ev('window.__s = []; true'); await app.keyCombo('s', { shift }); await sleep(120); return ev('window.__s[0] ?? null'); };
        const said = () => ev("[...document.querySelectorAll('.action-toast[data-shown=\"true\"]')].map((e) => e.textContent).join('|')");
        const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); await soft("!!document.querySelector('.forward-only-editor, .script-sheet') && !document.querySelector('.wz-splash')", 20000); await sleep(1400); };
        await open('sk'); await ev("document.querySelector('.forward-only-editor')?.focus(); true"); await app.typeKeys(' Eleven'); const before = await ev(STORED('sk')); const took = await chord(); const after = await ev(STORED('sk')), word = await said(), here = await ev("document.activeElement?.className ?? ''"); await app.typeKeys(' s'); const text = await ev("document.querySelector('.forward-only-editor').innerText");
        ok(`[${name}] K1 a Page: the key is the app's, her last words are stored at once, "Saved" is said, and she types on`, took === true && !before.includes('Eleven') && after.includes('Eleven') && word === 'Saved' && /forward-only-editor/.test(here) && / Eleven s$/.test(text.trimEnd()), { took, before: before.slice(-20), after: after.slice(-20), word, here, text: text.slice(-20) });
        await open('sk-script'); await ev("(() => { const l = [...document.querySelectorAll('.script-el')].pop(), r = l.getBoundingClientRect(); l.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, clientX: r.left + 20, clientY: r.top + 8 })); l.click(); document.querySelector('.script-el-active')?.focus(); return true; })()"); await sleep(400);
        await app.typeKeys(' Twelve'); const took2 = await chord(); const after2 = await ev(STORED('sk-script')), word2 = await said();
        ok(`[${name}] K2 a screenplay: the same`, took2 === true && /Twelve/i.test(after2) && word2 === 'Saved', { took2, after2, word2 });
        await ev("location.hash = '#/'; true"); await sleep(1500); const took3 = await chord();
        ok(`[${name}] K3 the Shelf: the browser's own window does not come`, took3 === true, { took3 });
        const took4 = await chord(true);
        ok(`[${name}] K4 Ctrl + Shift + S is left alone`, took4 === false, { took4 });
      } catch (e) { ok(`[${name}] ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 8;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nSAVE-KEY-DEC25 VERIFY: PASS (${count} checks)` : `\nSAVE-KEY-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
