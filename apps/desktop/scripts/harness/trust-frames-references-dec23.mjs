// CAMERA (not for a train): a References Section that builds itself, as a writer sees it.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'); const os = await import('node:os'); const path = await import('node:path');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-references-dec23-frames');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const book = (id, authors, year, title, y) => ({ id, kind: 'text', x: 40, y, w: 260, h: 120, z: 1, text: title, cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': authors, 'src-year': year, 'src-title': title, 'src-publisher': 'Varn University Press' } });
const CARDS = [book('c-alder', 'Alder, R.', '2019', 'Tide and ledger: Keeping time on a working quay', 40), book('c-brandt', 'Brandt, K.; Oyelaran, T.', '2021', 'Two clocks, one harbour', 200), book('c-ferro', 'Ferro, M.', '2014', 'What the skippers knew', 360)];
let n = 0;
await withHarness(async (app) => {
  const js = (e) => app.evalJs(e); fs.mkdirSync(FRAMES, { recursive: true });
  for (const [theme, room, w, h] of [['machina', 'dark', 2560, 1250], ['machina', 'light', 2560, 1250], ['plateau', 'day', 2560, 1250], ['nomad', 'dark', 2560, 1250], ['machina', 'dark', 1366, 768]]) {
    const tag = `${theme === 'plateau' ? 'arbor' : theme}-${room === 'dark' ? 'night' : 'day'}-${w}`;
    await app.emulateDpr(1, w, h); await app.goto('/');
    await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings && typeof window.wrizoCreateProject === 'function'", { label: 'seams', timeout: 30000 });
    await js(`(() => { const W = window; let k = 0; const mk = (row) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + (k++) + '.000Z', origin: 'project', source: 'page', ...row });
      const doc = W.wrizoCreateProject('Two Calendars', 'academic');
      mk({ id: 'fr-src', pageType: 'board', projectId: doc.id, text: 'Cards', boxes: ${JSON.stringify(CARDS)} });
      mk({ id: 'fr1', projectId: doc.id, orderIndex: 0, text: 'As the ledgers do [@c-alder|p. 41]. A second view [@c-brandt] and a third [@c-ferro].' }); mk({ id: 'frrefs', projectId: doc.id, orderIndex: 1, text: '' });
      W.wrizoPatchEntry('frrefs', { pageSettings: { name: 'References', template: 'bibliography' } }); W.wrizoDocSettings.set('fr1', { styleGuide: 'apa' }); localStorage.setItem('wrizo-mode-page-frrefs', 'drafting'); W.wrizoFlushNow(); return null; })()`);
    await js("location.hash = '#/page/frrefs'; null"); await app.reload();
    await app.waitFor("!!document.querySelector('.mode-pagecol') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 25000 });
    await js(theme === 'plateau' ? `document.documentElement.setAttribute('data-arbor2-room', '${room}'); null` : theme === 'nomad' ? `document.documentElement.setAttribute('data-nomad-room', '${room}'); null` : `document.documentElement.setAttribute('data-machina2-room', '${room}'); document.documentElement.setAttribute('data-room', '${room}'); null`); await sleep(1500);
    const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, `references-${tag}.png`), Buffer.from(s.data, 'base64')); n += 1;
    console.log(`${tag}: hands=${await js("JSON.stringify(['[data-built-head] [data-built-edit]', '[data-built-head] > span', '.reorg-part-foot-end', '.reorg-part-foot-go', '[data-built-list] .wz-row'].map((q) => { const e = document.querySelector(q); return e ? [getComputedStyle(e).fontSize, Math.round(e.getBoundingClientRect().height)] : null; }))")}`);
    console.log(`${tag}: built=${await js("!!document.querySelector('[data-built-list]')")}`);
  }
});
console.log(`\nTRUST-FRAMES-REFERENCES VERIFY: ${n === 5 ? 'PASS (5 frames)' : `FAIL - ${n}/5`}`);
process.exit(n === 5 ? 0 : 1);
