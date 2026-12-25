// THE BARS' LENGTH DOES NOT OUTLIVE THE PAGE (TRUST; after Fable's menu-after-pause patch, Dec 25: "if I have missed a way the bars leave or come back, say so"). A Page she leaves while the bars are going, or
// in the moment her press is bringing them back, must not leave that length on the desk: a menu's own opening reads it. In every theme, 1366 x 768, a Page in Draft:
//   L1  she writes, then presses Boards in the top bar (her hand brings the bars back and the press leaves the Page at once); back on a Page, a menu opens at its own pace (a quarter of a second or less)
//   L2  she writes and leaves for her Notes by the keyboard, the bars still away; on another Page a menu opens at its own pace
// Run: node scripts/harness/bars-length-leaves-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const THEMES = [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux'], ['nomad', 'Nomad']];
const EXPECTED = THEMES.length * 2;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const click = async (sel) => {
      const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false;
      // as a hand does: the mouse goes to it (which brings the bars back) and presses at once, inside the 400 ms
      await app.mouseMove(p.x + 40, p.y + 60); await app.mouseMove(p.x, p.y); await sleep(150); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); return true;
    };
    const page = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await soft("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-sliver-grip') && !document.querySelector('.wz-splash')"); await sleep(1200); };
    const write = async () => {
      await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return null; })()");
      await app.type(' and on'); await sleep(900);
    };
    // what a menu's opening takes, and where a length still stands
    const read = () => ev("(() => { const p = document.querySelector('.wz-sliver .wz-sliver-panel'); const kept = [...document.querySelectorAll('[style*=\"--fade-dur\"]')].map((e) => (e.id || e.tagName) + ':' + e.style.getPropertyValue('--fade-dur')).concat([...document.querySelectorAll('style[data-flux-fade]')].flatMap((s) => [...(s.sheet?.cssRules ?? [])].map((r) => r.style.getPropertyValue('--fade-dur')).filter(Boolean))); return { takes: p ? parseFloat(getComputedStyle(p).transitionDuration) : null, kept }; })()");
    await app.emulateDpr(1, 1366, 768);
    for (const [theme, name] of THEMES) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload();
      await soft("typeof window.wrizoCreateJournalPage === 'function'", 30000);
      await ev(`(() => { for (const id of ['bl-a', 'bl-b']) { window.wrizoCreateJournalPage({ id, text: 'The lamp is warm and the river is loud tonight.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); } window.wrizoFlushNow(); return null; })()`);
      await page('bl-a');
      await write();
      // the rail's places open beside the Page; the top bar's Boards leaves it
      await ev("(() => { const b = [...document.querySelectorAll('.reorg-top button, .reorg-top a')].find((x) => /^boards/i.test(x.textContent.trim())); if (b) b.setAttribute('data-bl-boards', ''); return !!b; })()");
      await click('[data-bl-boards]'); await sleep(1500);
      const gone1 = await ev("!document.querySelector('.forward-only-editor') ? location.hash : null");
      await page('bl-a');
      const l1 = await read();
      ok(`[${name}] L1 she writes, presses Boards in the top bar (the Page is left), comes back: a menu opens at its own pace`, !!gone1 && l1.takes !== null && l1.takes <= 0.25, { gone1, ...l1 });
      await write();
      // she leaves by the keyboard, the bars still away, for a place with no writing on it
      await ev("location.hash = '#/journal'; null"); await sleep(1500);
      const gone2 = await ev("!document.querySelector('.forward-only-editor') ? location.hash : null");
      await page('bl-b');
      const l2 = await read();
      ok(`[${name}] L2 she leaves for her Notes by the keyboard, the bars still away, and opens another Page: a menu there opens at its own pace`, !!gone2 && l2.takes !== null && l2.takes <= 0.25, { gone2, ...l2 });
    }
  });
} catch (e) { fails += 1; console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`); }
const pass = fails === 0 && count === EXPECTED;
console.log(pass ? `\nBARS-LENGTH-LEAVES-DEC25 VERIFY: PASS (${count} checks)` : `\nBARS-LENGTH-LEAVES-DEC25 VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(pass ? 0 : 1);
