// CAMERA (not for a train): the Sources tab's Cite lists and the page box, as a writer sees them.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'); const os = await import('node:os'); const path = await import('node:path');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-cite-button-dec23-frames');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const book = (id, authors, year, title, publisher, y) => ({ id, kind: 'text', x: 40, y, w: 260, h: 120, z: 1, text: title, cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': authors, 'src-year': year, 'src-title': title, ...(publisher ? { 'src-publisher': publisher } : {}) } });
const CARDS = [book('c-alder', 'Alder, R.', '2019', 'Tide and Ledger: Keeping Time on a Working Quay', 'Varn University Press', 40), book('c-brandt', 'Brandt, K.; Oyelaran, T.', '2021', 'Two Clocks, One Harbour', 'Quay Press', 200),
  book('c-ferro', 'Ferro, M.', '2014', 'What the Skippers Knew', '', 360), book('c-moss', 'Moss, J.', '2016', 'Small Boats in Winter', 'Quay Press', 520)];
const TEXT = 'The harbour keeps two calendars. The official one runs from January, as the ledgers do [@c-alder|p. 41]. The working one runs from the first warm landing.\n\nLandings rose through the summer and fell before the new year [@c-brandt].\n\nThree harbour books survive for the period. Two agree.';
let n = 0;
await withHarness(async (app) => {
  const js = (e) => app.evalJs(e); fs.mkdirSync(FRAMES, { recursive: true });
  const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(s.data, 'base64')); n += 1; };
  const centre = (sel) => js(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  for (const [theme, room, w, h] of [['machina', 'dark', 2560, 1250], ['machina', 'light', 2560, 1250], ['plateau', 'day', 2560, 1250], ['plateau', 'night', 2560, 1250], ['nomad', 'dark', 2560, 1250], ['nomad', 'light', 2560, 1250], ['machina', 'dark', 1366, 768]]) {
    const tag = `${theme === 'plateau' ? 'arbor' : theme}-${room === 'dark' || room === 'night' ? 'night' : 'day'}-${w}`;
    await app.emulateDpr(1, w, h); await app.goto('/');
    await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','${theme}'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings", { label: 'seams', timeout: 30000 });
    await js(`(() => { window.wrizoCreateJournalPage({ id: 'fb-src', pageType: 'board', origin: 'loose', text: 'References', boxes: ${JSON.stringify(CARDS)} }); window.wrizoCreateJournalPage({ id: 'fb', text: ${JSON.stringify(TEXT)}, source: 'page', origin: 'loose' }); window.wrizoDocSettings.set('fb', { menuType: 'paper' }); window.wrizoDocSettings.set('fb', { styleGuide: 'apa' }); window.wrizoPatchEntry('fb', { planBoardId: 'fb-src' }); localStorage.setItem('wrizo-mode-page-fb', 'drafting'); window.wrizoFlushNow(); return null; })()`);
    await js("location.hash = '#/page/fb'; null"); await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 25000 });
    await js(theme === 'plateau' ? `document.documentElement.setAttribute('data-arbor2-room', '${room}'); null` : theme === 'nomad' ? `document.documentElement.setAttribute('data-nomad-room', '${room}'); null` : `document.documentElement.setAttribute('data-machina2-room', '${room}'); document.documentElement.setAttribute('data-room', '${room}'); null`); await sleep(1200);
    if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
    await js("document.getElementById('wz-tutor-tab-links')?.click(); null"); await sleep(900);
    const row = await centre('[data-source-card="c-moss"] [data-cite-who]'); if (row) await app.mouseMove(row[0], row[1]); await sleep(500);
    await shot(`sources-${tag}`);
    await js(`(() => { const ed = [...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure')); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return null; })()`); await sleep(300);
    const at = await centre('[data-source-card="c-moss"] [data-cite-do]');
    if (at) { await app.mouseMove(at[0], at[1]); await app.mouseDown(at[0], at[1]); await app.mouseUp(at[0], at[1]); await sleep(900); await app.type('88'); await sleep(400); }
    await shot(`asks-${tag}`);
    console.log(`${tag}: theme=${await js("document.documentElement.getAttribute('data-theme')")} room=${await js("['data-room','data-machina2-room','data-arbor2-room','data-nomad-room'].map((a) => document.documentElement.getAttribute(a)).join('/')")} box=${await js("!!document.querySelector('[data-cite-box]')")}`);
  }
});
console.log(`\nTRUST-FRAMES-CITE-BUTTON VERIFY: ${n === 14 ? 'PASS (14 frames)' : `FAIL - ${n}/14`}`);
process.exit(n === 14 ? 0 : 1);
