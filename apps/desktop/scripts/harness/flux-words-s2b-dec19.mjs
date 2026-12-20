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
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'flux-words-s2b-dec19');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

// A CAMERA for S2b (POLISH, Dec 19), never merged: Flux's rail words at 10 (1366) up to 11 (2560) with the rail's names ON: the longest word of every rail group, its box, and whether it is clipped (flux-v3 clips a word that does not fit).
const GROUPS = `(() => {
  const labels = [...document.querySelectorAll('.wz-reorg-rail .wz-strip-label')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().width > 4);
  const groups = new Map();
  for (const e of labels) { const strip = e.closest('.desk-frame-strip'); const sec = e.closest('.wz-strip-section'); const g = e.closest('.wz-strip-foot') ? 'foot' : sec ? 'section-' + [...strip.querySelectorAll('.wz-strip-section')].indexOf(sec) : 'other'; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(e); }
  return [...groups].map(([g, els]) => { const e = els.slice().sort((a, b) => b.textContent.trim().length - a.textContent.trim().length)[0]; const r = e.getBoundingClientRect(); return { group: g, n: els.length, word: e.textContent.trim(), font: getComputedStyle(e).fontSize, w: Math.round(r.width), scrollW: e.scrollWidth, clientW: e.clientWidth, clipped: e.scrollWidth > e.clientWidth + 0.5, anyClipped: els.some((x) => x.scrollWidth > x.clientWidth + 0.5) }; });
})()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const all = {};
    for (const size of SIZES) {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!window.wrizoPrefs", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set('flux'); W.wrizoPrefs.set('railNames', { on: true });
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        W.wrizoCreateJournalPage({ id: 'ps-1', text: 'Chapter 1\\nThe morning light came in low across the table.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        localStorage.setItem('wrizo-mode-page-ps-1', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ps-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
      const groups = await ev(GROUPS);
      all[size[0]] = groups;
      const s = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 220, height: size[1], scale: 1 } });
      fs.writeFileSync(path.join(OUT, `flux-rail-${size[0]}.png`), Buffer.from(s.data, 'base64'));
      ok(`[flux ${size[0]}] the rail's words were read`, Array.isArray(groups) && groups.length > 0, groups && groups.length);
    }
    fs.writeFileSync(path.join(OUT, 'words.json'), JSON.stringify(all, null, 1));
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 4;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nFLUX-WORDS-S2B-DEC19 VERIFY: PASS (${count} reads)` : `\nFLUX-WORDS-S2B-DEC19 VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(pass ? 0 : 1);
