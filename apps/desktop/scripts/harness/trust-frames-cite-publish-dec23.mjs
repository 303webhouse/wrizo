// TRUST camera: Publish with cites, APA and Chicago. A camera, not a check. Not for a train.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-cite-publish-dec23-frames');
const TEXT = 'The harbour keeps two calendars, as the ledgers say [@c-alder|p. 41]. Two skippers agree.[^1] As [@c-alder|p. 88|sentence] put it, the fleet counts its own year.\n\n[^1]: Both gave the same date.';
const CARDS = [{ id: 'c-alder', kind: 'text', x: 40, y: 40, w: 260, h: 120, z: 1, text: 'Tide and Ledger', cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': 'Alder, R.', 'src-year': '2019', 'src-title': 'Tide and Ledger' } }];
let n = 0, bad = 0;
await withHarness(async (app) => {
  const js = (e) => app.evalJs(e); fs.mkdirSync(FRAMES, { recursive: true });
  for (const [theme, room, w, h] of [['machina', 'light', 2560, 1250], ['plateau', 'dark', 1366, 768]]) for (const guide of ['apa', 'chicago']) {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await js(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings", { label: 'seams', timeout: 30000 });
    await js(`(() => { window.wrizoCreateJournalPage({ id: 'pv-src', pageType: 'board', origin: 'loose', text: 'References', boxes: ${JSON.stringify(CARDS)} }); window.wrizoCreateJournalPage({ id: 'pv', text: ${JSON.stringify(TEXT)}, source: 'page', origin: 'loose' }); window.wrizoDocSettings.set('pv', { styleGuide: '${guide}' }); localStorage.setItem('wrizo-mode-page-pv', 'drafting'); window.wrizoFlushNow(); return null; })()`);
    await js("location.hash = '#/page/pv'; null"); await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 25000 }); await js(`document.documentElement.setAttribute('data-room', '${room}'); null`);
    await js('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="publish"]\')?.click(); null'); await app.waitFor("!!document.querySelector('.reorg-pub-words')", { label: 'publish', timeout: 10000 }).catch(() => {}); await sleep(1200);
    const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, `publish-${guide}-${theme === 'plateau' ? 'arbor' : theme}-${w}.png`), Buffer.from(s.data, 'base64'));
    const t = await js("(document.querySelector('.reorg-pub-words') || {}).innerText || ''"); n += 1; if (t.includes('[@')) bad += 1; console.log(`${guide} ${theme}: ${t.slice(0, 160).replace(/\n/g, ' / ')}`);
  }
});
console.log(`\nTRUST-FRAMES-CITE-PUBLISH VERIFY: ${n === 4 && !bad ? 'PASS (4 frames)' : `FAIL - ${bad} with a token, ${n}/4`}`);
process.exit(n === 4 && !bad ? 0 : 1);
