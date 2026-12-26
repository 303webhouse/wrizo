// BESIDE SOMETHING HER PAGE KEEPS ITS OWN SIZE (Fable, Dec 25). With the Workshop or a Board beside her Page, both side menus are out of sight; they still took their room from it, and their two keys still opened them unseen.
//   S1  a menu left open, then the Workshop (1366): her Page is as large as with no menu, and back in Draft the menu and the Page's size are as she left them
//   S2  in the Workshop Ctrl + [ and Ctrl + ] open nothing (they opened a menu nobody saw)
//   S3  the Pages list open in the Workshop, then the two keys (2560): no error, and her Page's size is settled in a few looks (the page's size and the split's shift sent each other round without end: "Maximum call stack size exceeded", her Page at half its size)
//   S4  the same with a screenplay beside the Workshop
// Run: node scripts/harness/beside-sizes-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const PROSE = 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating.\\n\\nNobody argued with Maren about a hull.';
const LOOKS = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux'], ['nomad', 'Nomad']];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 9000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const start = async (theme, W, H) => {
      await app.emulateDpr(1, W, H);
      await ev("location.hash = '#/'; true"); await sleep(200);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-intake', '0'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z', s = W.wrizoCreateProject('Low Water', 'creative'); W.wrizoCreateJournalPage({ id: 'bs', text: '${PROSE}', createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: 0 });
        W.wrizoCreateJournalPage({ id: 'bs-script', text: 'INT. HARBOR - NIGHT\\n\\nMaren counts the ropes.', createdAt: now, source: 'page', origin: 'loose', pageType: 'script' }); localStorage.setItem('wrizo-mode-page-bs', 'drafting'); localStorage.setItem('wrizo-mode-page-bs-script', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      // every size given to her Page is counted, and every error
      await ev("(() => { const W = window; W.__sizes = 0; W.__errs = []; W.addEventListener('error', (e) => W.__errs.push(String(e.message))); const set = CSSStyleDeclaration.prototype.setProperty; CSSStyleDeclaration.prototype.setProperty = function (k, ...r) { if (k === '--wz-k') W.__sizes += 1; return set.call(this, k, ...r); }; return true; })()");
    };
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); const there = await soft("!!document.querySelector('.forward-only-editor, .script-sheet') && !document.querySelector('.wz-splash')", 20000); await sleep(1400); return there; };
    const key = async (k) => { await ev(`(document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: '${k}', code: 'Bracket${k === '[' ? 'Left' : 'Right'}', ctrlKey: true, bubbles: true, cancelable: true })); true`); await sleep(900); };
    const mode = async (m) => { await ev(`document.querySelector('[data-mode-key="${m}"]')?.click(); true`); await sleep(1300); };
    const see = () => ev(`(() => { const p = document.querySelector('.mode-page, .script-sheet'), s = document.querySelector('.desk-frame-stage'), on = (q) => document.querySelector(q)?.dataset.open === 'true'; return { wide: Math.round(p?.getBoundingClientRect().width ?? 0), k: s?.style.getPropertyValue('--wz-k'), beside: !!s?.hasAttribute('data-split'), front: on('.wz-sliver-panel'), back: on('.wz-tutor-panel'), errs: window.__errs.length, sizes: window.__sizes }; })()`);
    for (const [theme, name] of LOOKS) {
      try {
        await start(theme, 1366, 768); await open('bs');
        const rest = await see(); await mode('workshop'); const plain = await see(); await mode('draft');
        await key(']'); const menu = await see(); await mode('workshop'); const beside = await see();
        await mode('draft'); const again = await see();
        ok(`[${name}] S1 a menu left open, then the Workshop: her Page is as large as with no menu, and back in Draft all is as she left it`, plain.beside && menu.back && beside.beside && beside.wide >= plain.wide - 2 && again.back === menu.back && Math.abs(again.wide - menu.wide) <= 2, { rest, plain, menu, beside, again });
        if (menu.back) await key(']');
        await mode('workshop'); await key('['); const l = await see(); await key(']'); const r = await see(); await mode('draft'); const out = await see();
        ok(`[${name}] S2 in the Workshop the two menus' keys open nothing, then or afterwards`, l.beside && !l.front && !r.front && !r.back && !out.front && !out.back, { l, r, out });
        for (const [id, what, n] of [['bs', 'her Page', 'S3'], ['bs-script', 'her screenplay', 'S4']]) {
          await start(theme, 2560, 1250); await open(id); await mode('workshop');
          await ev("document.querySelector('.wz-strip-item[data-category=\"reorg-docs\"]')?.click(); true"); await sleep(1000);
          const was = await see(); await ev('window.__sizes = 0; true'); await key('['); await key(']'); const now = await see();
          ok(`[${name}] ${n} the Pages list open beside ${what} at 2560, then the two keys: no error, and a size settled in a few looks`, was.beside && now.beside && now.errs === 0 && now.sizes <= 30 && Math.abs(now.wide - was.wide) <= 2, { was, now });
        }
      } catch (e) { ok(`[${name}] ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 16;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nBESIDE-SIZES-DEC25 VERIFY: PASS (${count} checks)` : `\nBESIDE-SIZES-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
