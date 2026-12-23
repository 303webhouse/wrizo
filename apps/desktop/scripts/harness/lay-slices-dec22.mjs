// CLOSED SECTIONS ARE LAID ONE TO AN IDLE SLICE (Fable, Dec 22, 2:29 pm: "when she changes the spacing of all 40 Sections, the closed ones are laid in one go, about 370 ms on my machine, once, at the pause.
// Lay one closed Section in each idle slice, and keep only the last 64 it laid"). A Doc of 40 Sections; she moves the Page Setup slider, so every Section needs laying again.
//   P   premise: the Sections were laid again (39 copies of the closed ones)
//   L1  never more than one closed Section's copy laid in one task
//   L2  the count the slices reach is the count a fresh open of the Page makes
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const N = 40;
const PARA = 'The morning light came in low across the table, and she began to write of the harbour, the ferry and the salt on every coat, and the two brothers who never came back from the north road that winter. ';
const text = (i) => `Section ${i}\n\n${Array.from({ length: 12 }, () => PARA).join('\n\n')}`;
const SLIDER = "document.querySelector('[data-text-fold-body=\"pagesetup\"] .wz-page-setup-range')";
const READ = '(() => { const s = window.wrizoPageBreaks(); return { id: s.id, total: s.total, breaks: s.breaks.length }; })()';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { await ev(`(() => { const b = document.querySelector(${q(sel)}); if (b) b.click(); return !!b; })()`); await sleep(wait); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 }).catch(() => {});
    await ev(`(() => { const W = window; W.wrizoTheme.set('machina'); const d = W.wrizoCreateDrawer('Fiction'); const m = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(m.id, d.id);
      ${q(Array.from({ length: N }, (_, i) => text(i + 1)))}.forEach((t, i) => { const id = 'ly-' + (i + 1); W.wrizoCreateJournalPage({ id, text: t, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: i }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); });
      W.wrizoFlushNow(); return true; })()`);
    const open = async () => {
      await ev("history.replaceState(null, '', '/?reorg=1#/page/ly-1'); null");
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor > .wz-row')", { label: 'the page', timeout: 25000 }).catch(() => {});
    };
    const settled = async () => {
      let last = null, same = 0;
      for (let i = 0; i < 40 && same < 3; i += 1) { await sleep(500); const now = await ev(READ); if (last && JSON.stringify(now) === JSON.stringify(last)) same += 1; else same = 0; last = now; }
      return last;
    };
    await open();
    await settled();
    // count the measuring copies laid in one task: the observer is told of them once per task
    await ev(`(() => { const w = window; w.__lays = { most: 0, all: 0 }; new MutationObserver((recs) => { let n = 0; for (const r of recs) for (const a of r.addedNodes) if (a.nodeType === 1 && a.classList.contains('wz-letter-measure')) n += 1; if (n) { w.__lays.all += n; w.__lays.most = Math.max(w.__lays.most, n); } }).observe(document.body, { childList: true }); return true; })()`);
    if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
    await click('#wz-sliver-tab-text', 400);
    await click('[data-text-fold="pagesetup"]', 700);
    const moved = await ev(`(() => { const el = ${SLIDER}; if (!el) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '2'); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); el.blur(); return true; })()`);
    await sleep(1500);
    const after = await settled();
    const lays = await ev('window.__lays');
    ok('P the closed Sections were laid again after the slider', moved && lays.all >= N - 1, { moved, lays });
    ok('L1 never more than one Section\'s copy laid in one task', lays.most <= 1, lays);
    await open();
    const fresh = await settled();
    ok('L2 the count the slices reach is the count a fresh open makes', !!after && !!fresh && after.total === fresh.total && fresh.total > N, { after, fresh });
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `LAY-SLICES-DEC22 VERIFY: FAIL - ${fails}/${count}` : `LAY-SLICES-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
