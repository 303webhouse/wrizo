// SECTIONS ▾ → FROM A PRESET: THE LIST ENDS INSIDE THE DRAWER (PRESETS-B, Dec 25). The list ran 36 to 46 px under the drawer's foot at every size and in every look, so scrolled to its end the last preset
// could not be seen or pressed. Machina, Arbor and Flux at 1366 x 768 and 2560 x 1440.
//   R [look size]  scrolled to the end, the last preset is what stands under a pointer at its middle, and the list ends inside the drawer
// Run: node apps/desktop/scripts/harness/sections-presets-reach-dec25.mjs (a box turn, or Actions)
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('SECTIONS-PRESETS-REACH PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const press = async (sel) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(500); return true; };
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const [w, h] of [[1366, 768], [2560, 1440]]) {
      await app.emulateDpr(1, w, h); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme',${J(theme)}); history.replaceState(null,'','/?reorg=1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
      await ev("window.wrizoCreateJournalPage({ id: 'sr', text: 'A page with words of her own.', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-sr', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/sr'; null");
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 }).catch(() => {});
      await sleep(900);
      await menuAt(app, 'left', 'parts', 800);
      const opened = (await press('.wz-sliver [data-doc-menu-item="special"]')) && (await press('[data-doc-menu] [data-doc-kind]'));
      const got = await ev(`(() => { const all = [...document.querySelectorAll('[data-doc-menu] [data-preset-pick]')]; const last = all[all.length - 1]; if (!last) return null;
        for (let n = last.parentElement; n; n = n.parentElement) { if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) n.scrollTop = n.scrollHeight; }
        const r = last.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { picks: all.length, last: last.textContent.trim(), foot: Math.round(document.querySelector('[data-doc-menu]').getBoundingClientRect().bottom), drawer: Math.round(document.querySelector('.wz-sliver-panel').getBoundingClientRect().bottom), reach: !!e && last.contains(e) }; })()`);
      ok(`R [${theme} ${w}] scrolled to its end the last preset can be pressed, and the list ends inside the drawer`, opened && !!got && got.picks > 20 && got.reach && got.foot <= got.drawer, got ?? { opened });
    }
  }
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 500)}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`SECTIONS-PRESETS-REACH VERIFY: ${failed || !checks.length ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length}/${checks.length})`}`);
process.exit(failed || !checks.length ? 1 : 0);
