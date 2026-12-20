Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const THEMES = [{ id: 'flux', name: 'flux' }];
const SIZES = [[1366, 768], [1680, 945], [1920, 1080], [2560, 1250]];
const ROOMS = [['day', 'light']];
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour, and the harbour is full of boats that have not gone out in a week. '.repeat(10);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'bar-probe-s2b-dec19');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

// A CAMERA, never merged (POLISH, Dec 19): the top bar's boxes in Flux and Machina at 1366 and 1920, to learn which box sets the bar's height (page-size.mjs I: the page's top is 107 in every theme).
const BAR = `(() => {
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { t: Math.round(r.top * 10) / 10, h: Math.round(r.height * 10) / 10, mt: cs.marginTop, mb: cs.marginBottom, pt: cs.paddingTop, pb: cs.paddingBottom, bt: cs.borderTopWidth, bb: cs.borderBottomWidth, lh: cs.lineHeight, fs: cs.fontSize, bs: cs.boxSizing, disp: cs.display }; };
  const q = (s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length);
  const tab = q('.desk-mode-tab'); const chain = []; for (let e = tab; e && e !== document.body && chain.length < 7; e = e.parentElement) chain.push({ cls: (typeof e.className === 'string' ? e.className : '').split(' ').slice(0, 3).join('.'), ...R(e) });
  return { chain, door: R(q('.page-plan-door')), search: R(q('.reorg-top-search')), notes: R(q('.reorg-top-notes')), top: R(q('.reorg-top')), name: R(q('.reorg-top-name-btn')), page: R(q('.mode-page')) };
})()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const all = {};
    for (const size of [[1366, 768], [1920, 1080]]) for (const theme of ['flux', 'machina']) {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set('${theme}');
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        W.wrizoCreateJournalPage({ id: 'ps-1', text: 'Chapter 1 The morning light came in low across the table.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        localStorage.setItem('wrizo-mode-page-ps-1', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ps-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
      all[`${theme} ${size[0]}`] = await ev(BAR);
      ok(`[${theme} ${size[0]}] the bar was read`, !!all[`${theme} ${size[0]}`] && all[`${theme} ${size[0]}`].chain.length > 2, null);
    }
    fs.writeFileSync(path.join(OUT, 'bar.json'), JSON.stringify(all, null, 1));
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 4;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nBAR-PROBE VERIFY: PASS (${count} reads)` : `\nBAR-PROBE VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(pass ? 0 : 1);
