// SHE LEAVES FREE WRITE AND WRITES ON (Fable, Dec 25). The next editor was made from her words as they stood when the change was asked for: on a busy machine a word typed between Escape and the new editor went into the old one, and was gone from the page and from what is saved.
// The gap is made by hand here, so it is there every time: Escape, and the word in the same breath, before the app has drawn anything.
//   W1  a Page: the word is on the page, saved, and what she types next stands after it
//   W2  what she struck in Free Write stays struck out of her words, the word after it is kept
//   W3  a screenplay: the same, and in the order she typed it
// Run: node scripts/harness/leave-write-on-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const LOOKS = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux'], ['nomad', 'Nomad']];
const BREATH = (word) => `(() => { const ed = document.activeElement, esc = (t) => document.dispatchEvent(new KeyboardEvent(t, { key: 'Escape', bubbles: true, cancelable: true })); esc('keydown'); esc('keyup');
  const mode = document.querySelector('[data-mode-key][aria-selected="true"]')?.dataset.modeKey ?? null;
  for (const ch of ' ${word}') ed.dispatchEvent(new InputEvent('beforeinput', { inputType: 'insertText', data: ch, bubbles: true, cancelable: true }));
  return { mode, hers: !!ed?.isContentEditable }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 9000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const start = async (theme) => {
      await app.emulateDpr(1, 1366, 768);
      await ev("location.hash = '#/'; true"); await sleep(200);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', '${theme}'); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z'; W.wrizoCreateJournalPage({ id: 'wo', text: 'Maren counted what was floating.', createdAt: now, source: 'page', origin: 'loose', pageType: 'manuscript' });
        W.wrizoCreateJournalPage({ id: 'wo-script', text: 'INT. HARBOR - NIGHT\\n\\nMaren counts the ropes.', createdAt: now, source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('wo-script', { script: { v: 1, scenes: [{ id: 'wo-0', heading: { id: 'wo-0', t: 'scene', text: 'INT. HARBOR - NIGHT' }, body: [{ id: 'wo-1', t: 'action', text: 'Maren counts the ropes.' }] }] } });
        localStorage.setItem('wrizo-mode-page-wo', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
    };
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); const there = await soft("!!document.querySelector('.forward-only-editor, .script-sheet') && !document.querySelector('.wz-splash')", 20000); await sleep(1200); return there; };
    const mode = async (m) => { await ev(`document.querySelector('[data-mode-key="${m}"]')?.click(); true`); await sleep(1100); };
    const saved = async (id) => { await ev('window.wrizoFlushNow(); true'); await sleep(250); return ev(`new Promise((r) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => { const g = o.result.transaction('journalEntries').objectStore('journalEntries').get('${id}'); g.onsuccess = () => { const e = g.result; r(e?.script?.scenes ? e.script.scenes.flatMap((s) => [s.heading, ...s.body]).map((x) => x.text).join(' / ') : e?.text ?? ''); }; g.onerror = () => r('?'); }; o.onerror = () => r('?'); })`); };
    const shown = () => ev("(document.querySelector('.script-sheet') ?? document.querySelector('.forward-only-editor'))?.innerText.replace(/\\s+/g, ' ') ?? ''");
    const at = () => ev("document.querySelector('[data-mode-key][aria-selected=\"true\"]')?.dataset.modeKey ?? null");
    for (const [theme, name] of LOOKS) {
      try {
        await start(theme); await open('wo'); await mode('freewrite'); await ev("document.querySelector('.forward-only-editor')?.focus(); true");
        await app.typeKeys(' One more'); await sleep(300);
        const b1 = await ev(BREATH('lantern')); await sleep(800); await app.typeKeys(' burned'); await sleep(2600);
        const s1 = await shown(), k1 = await saved('wo');
        ok(`[${name}] W1 a word typed as she leaves Free Write is on the page and saved, and what she types next stands after it`, b1.mode === 'freewrite' && b1.hers && (await at()) === 'draft' && s1.includes('One more lantern burned') && k1.includes('One more lantern burned'), { b1, s1: s1.slice(-60), k1: k1.slice(-60) });
        await mode('freewrite'); await ev("document.querySelector('.forward-only-editor')?.focus(); true"); await app.typeKeys(' low'); await sleep(200);
        await app.key('Backspace'); await sleep(300);
        const b2 = await ev(BREATH('late')); await sleep(800); await sleep(2300);
        const s2 = await shown(), k2 = await saved('wo');
        ok(`[${name}] W2 what she struck is not in her words, and the word she typed as she left is`, b2.mode === 'freewrite' && !/burned low/.test(s2) && !/burned low/.test(k2) && / late$/.test(s2.trim()) && / late$/.test(k2.trim()), { b2, s2: s2.slice(-60), k2: k2.slice(-60) });
        await open('wo-script'); await ev("(() => { const l = [...document.querySelectorAll('.script-el')].pop(); const r = l.getBoundingClientRect(); l.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, clientX: r.left + 20, clientY: r.top + r.height / 2 })); l.click(); return true; })()"); await sleep(500);
        await mode('freewrite'); await ev("document.querySelector('.script-el-active')?.focus(); true"); await app.typeKeys(' One more'); await sleep(300);
        const b3 = await ev(BREATH('lantern')); await sleep(900); await app.typeKeys(' burned'); await sleep(2600);
        const s3 = await shown(), k3 = await saved('wo-script');
        ok(`[${name}] W3 a screenplay: the word is kept, in the order she typed it`, b3.mode === 'freewrite' && b3.hers && s3.includes('ropes. One more lantern burned') && k3.includes('ropes. One more lantern burned'), { b3, s3: s3.slice(-80), k3: k3.slice(-80) });
      } catch (e) { ok(`[${name}] ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 12;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nLEAVE-WRITE-ON-DEC25 VERIFY: PASS (${count} checks)` : `\nLEAVE-WRITE-ON-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
