// FRAMES, NOT A CHECK (Fable, Dec 26, 2:30): the four book pages on the Page in Arbor, Flux and Nomad, by day and by night, with names that take two lines. Read them with the eye.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const NAME = 'Alexandria Wilhelmina Featherstonehaugh-Montgomery of the Northern Landing';
const PAGES = [
  ['copyright', 'Copyright', `© 2026, ${NAME}. All rights reserved.`],
  ['dedication', 'Dedication', `For ${NAME}, who kept the lamp.`],
  ['epigraph', 'Epigraph', `The sea is all there is, and the book is only what the tide leaves behind it.\n${NAME}`],
  ['about', 'About the Author', `${NAME} writes by the water, and has kept a book of the ferry for nine winters.`],
];
let shot = 0;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateProject === 'function'", { label: 'Desk' });
  const ids = await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Keeper of the Northern Landing and Other Long Names'); const at = (i) => '2026-04-0' + (i + 1) + 'T00:00:00.000Z';
    const rows = ${J([['Copyright', PAGES[0][2]], ['Dedication', PAGES[1][2]], ['Epigraph', PAGES[2][2]], ['Chapter 1', 'The tide came in under the door.'], ['About the Author', PAGES[3][2]]])};
    return rows.map(([name, text], i) => { const id = 'bf' + i; W.wrizoCreateJournalPage({ id, text, createdAt: at(i), source: 'page', origin: null, projectId: p.id }); W.wrizoPatchEntry(id, { pageSettings: { menuType: 'story', name, order: i } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); return id; }); })()`);
  await ev('window.wrizoFlushNow(); null');
  const byName = { copyright: ids[0], dedication: ids[1], epigraph: ids[2], about: ids[4] };
  for (const theme of ['plateau', 'flux', 'nomad']) {
    for (const tone of ['light', 'dark']) {
      await ev(`location.hash = '#/'; localStorage.setItem('wrizo-theme', '${theme}'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoThemePrefs === 'object'", { label: 'prefs', timeout: 20000 });
      await ev(`window.wrizoThemePrefs.set({ page: '${tone}' }); null`);
      for (const [key] of PAGES) {
        await ev(`location.hash = '#/page/${byName[key]}'; null`);
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 }).catch(() => {});
        await sleep(2200);
        const seen = await ev("(() => ({ theme: document.documentElement.getAttribute('data-theme'), tone: document.documentElement.getAttribute('data-page'), book: document.querySelector('.wz-ink-sheet')?.getAttribute('data-book-page') }))()");
        console.log('FRAME', theme, tone, key, J(seen));
        if (tone === 'light') console.log('GEO', theme, key, J(await ev("(() => { const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; }; const sheet = document.querySelector('.wz-ink-sheet'); return { page: R(document.querySelector('.mode-page')), sheet: R(sheet), ed: R(sheet?.querySelector('.forward-only-editor')), row: R(sheet?.querySelector('.forward-only-editor .wz-row')), onward: R([...sheet?.querySelectorAll('button, a') ?? []].pop()), tall: innerHeight }; })()")));
        if (FRAMES) { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `book-${key}-${theme === 'plateau' ? 'arbor' : theme}-${tone === 'light' ? 'day' : 'night'}.png`), Buffer.from(s.data ?? s.result?.data, 'base64')); shot += 1; }
      }
    }
  }
});
console.log(shot === 24 || !FRAMES ? `\nBOOK-FRAMES: PASS (${shot} frames)` : `\nBOOK-FRAMES: FAIL (${shot} of 24 frames)`);
process.exit(0);
