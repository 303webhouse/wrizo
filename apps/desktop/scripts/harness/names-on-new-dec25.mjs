// NAMES ON THE ICONS START ON FOR A NEW ACCOUNT (piece A of the menu build brief; NOMAD, Dec 25; reorg/railNames.ts over reorg/railGrows.ts's rule for who is new). Machina and Arbor.
//   N1  a new writer's first Page: the Edge's tabs wear Tools and Plan, the switch in Settings reads on, and nothing is saved
//   N2  it is still so on her second Page
//   N3  she turns it off: off on the rail and the Edge, saved, and still off after a reload
//   N4  a writer whose oldest Page was made before the day: off, and nothing is saved
//   N5  she who was here before and turned it on keeps it on
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 500)}`}`); };
const AFTER = '2027-06-01T00:00:00.000Z', BEFORE = '2026-04-01T00:00:00.000Z';   // after and before the day (reorg/railGrows.ts)
const SEE = `(() => { const w = (s) => (document.querySelector(s)?.textContent || '').trim(); return { L: w('.wz-sliver-grip .wz-pgedge-rest-word'), R: w('.wz-tutor-grip .wz-pgedge-rest-word'), rail: document.querySelector('[data-reorg-rail]')?.getAttribute('data-rail-names'), pref: window.wrizoPrefs?.pref('railNames') ?? null }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), PAGE = '.forward-only-editor';
    const ready = async () => { await app.waitFor(`!document.querySelector('.wz-splash') && !!document.querySelector('${PAGE}')`, { label: 'a Page', timeout: 25000 }).catch(() => {}); await sleep(1500); };
    const clean = async (theme) => { await app.goto('/'); await ev('localStorage.clear(); null'); await app.goto('/'); await sleep(1200); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null"); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {}); await ev(`window.wrizoTheme.set(${J(theme)}); null`); };
    const page = async (id, at) => { await ev(`window.wrizoCreateJournalPage(${J({ id, text: 'Maren salted the cod before the light came.', origin: 'project', source: 'page', pageType: 'manuscript', createdAt: at })}); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow(); null`); await sleep(400); };
    const go = async (id) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await ready(); };
    await app.emulateDpr(1, 2560, 1250);
    for (const [theme, look] of [['machina', 'Machina'], ['plateau', 'Arbor']]) {
      await clean(theme); await page('n1', AFTER); await go('n1'); const a = await ev(SEE);
      // SUCCESSOR (FIX, Dec 31; a resting tab's word is the tab that stands there, the one last used or the side's first, Nick's laptop list of Dec 30; on a new writer's first Page that is Text). The old line, verbatim:
//>       ok(`[${look}] N1 a new writer sees Tools and Plan on her first Page, and nothing is saved`, a.L === 'Tools' && a.R === 'Plan' && a.rail !== 'off' && a.pref === null, a);
      ok(`[${look}] N1 a new writer sees Tools and Plan on her first Page, and nothing is saved`, a.L === 'Text' && a.R === 'Plan' && a.rail !== 'off' && a.pref === null, a);
      await page('n2', AFTER); await go('n2'); const b = await ev(SEE);
      // SUCCESSOR (FIX, Dec 31; a resting tab's word is the tab that stands there, the one last used or the side's first, Nick's laptop list of Dec 30; on a new writer's first Page that is Text). The old line, verbatim:
//>       ok(`[${look}] N2 still so on her second Page`, b.L === 'Tools' && b.R === 'Plan' && b.pref === null, b);
      ok(`[${look}] N2 still so on her second Page`, b.L === 'Text' && b.R === 'Plan' && b.pref === null, b);
      await ev("window.wrizoPrefs.set('railNames', { on: false }); null"); await sleep(600); const c = await ev(SEE); await go('n2'); const d = await ev(SEE);
      ok(`[${look}] N3 she turns it off: off on the rail and the Edge, and after a reload`, c.L === '' && c.R === '' && c.rail === 'off' && d.L === '' && d.rail === 'off' && d.pref?.on === false, { c, d });
      await clean(theme); await page('o1', BEFORE); await page('n3', AFTER); await go('n3'); const e = await ev(SEE);
      ok(`[${look}] N4 a writer from before the day: off, and nothing is saved`, e.L === '' && e.rail === 'off' && e.pref === null, e);
      await ev("window.wrizoPrefs.set('railNames', { on: true }); null"); await go('n3'); const f = await ev(SEE);
      // SUCCESSOR (FIX, Dec 31; a resting tab's word is the tab that stands there, the one last used or the side's first, Nick's laptop list of Dec 30; on a new writer's first Page that is Text). The old line, verbatim:
//>       ok(`[${look}] N5 she turned it on herself: on`, f.L === 'Tools' && f.rail !== 'off', f);
      ok(`[${look}] N5 she turned it on herself: on`, f.L === 'Text' && f.rail !== 'off', f);
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NAMES-ON-NEW-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
