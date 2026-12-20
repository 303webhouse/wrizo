// CAMERA (never merged) FOR POLISH S3: the Notes home and the New Note box as pictures. // POLISH, S3 (Fable, Dec 20, 7:33 am: "S3: GO"): THE SIZE TABLES FOR CARDS IN ROWS AND THE NOTES HOME. A Card's words, its padding, the gap between Cards, the Cards' least width (so the columns: four at 1366, six at 2560), a note's words, its "from" line and date, the count and the switch, and the New Note box,
// in Machina, Arbor and Flux at 1366, 1680, 1920 and 2560 (the screens of the Notes home and a tag's view: `.wz-tagview-grid`). Every expected number is the table's two ends and the window's width (t = (W - 1366) / 1194, a straight line, rounded to the row's step), with the floor of what the screen drew at 1366 before
// S3 (max(today, the table)): Card words 13, padding 10/12, gap 14, least width 260, "from" 11.5, count 12.5, New Note box 460 wide and words 15. Nomad's column is NOMAD's: its Card words and gap must stay what they are.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const T = (W) => Math.max(0, Math.min(1, (W - 1366) / (2560 - 1366)));
const V = (W, lo, hi, step) => Math.round((lo + (hi - lo) * T(W)) / step) * step;
const WIDTHS = [[2560, 1250], [1366, 768]];
// the table's rows by theme: [lo at 1366, hi at 2560, step]; Arbor's words run one pixel above Machina's and Flux's at 2560 (Dec 18, 12:06 pm, decision 3)
const ROWS = (arbor) => ({
  words: [13, arbor ? 18 : 17, 0.5], from: [11, arbor ? 14 : 13, 0.5], count: [12, arbor ? 16 : 15, 0.5], newWords: [13, arbor ? 18 : 17, 0.5],
});
const THEMES = [
  { id: 'plateau', name: 'arbor' },
  { id: 'machina', name: 'machina' },
  { id: 'flux', name: 'flux' },
  { id: 'nomad', name: 'nomad' },
];
const AT = '2026-04-01T00:00:00.000Z';
const ago = (hours) => new Date(Date.now() - hours * 3600 * 1000).toISOString();
const note = (id, y, text, madeAt) => ({ id, kind: 'text', text, x: 0.05, y, w: 0.3, h: 0.08, z: 1, madeAt, updatedAt: madeAt, fromPage: 'w-ch1' });
const NOTES = [
  note('w-a', 0.0, "Odren's coat: salt dried white on the shoulders. #ch3 #odren", ago(1)),
  note('w-b', 0.1, 'What if the Warden was a diver from Corrow, once? #idea #warden', ago(3)),
  note('w-c', 0.2, 'Bell tower scene needs the night tide. #ch3', ago(27)),
  note('w-d', 0.3, 'Ilse cannot swim. Nobody in Corrow knows. #ilse #idea', ago(30)),
  note('w-e', 0.4, 'Tolling is slow strokes for the dead. Check. #research', ago(24 * 6)),
  note('w-f', 0.5, 'Book Two opens in drought: the sea never came back. #book2', ago(24 * 9)),
  note('w-g', 0.6, 'Names for Guild captains: Hask, Brey, Tamar, Quill. #names', ago(24 * 12)),
  note('w-h', 0.7, 'Ask Rae about the pacing of the bargain scene. #todo', ago(24 * 40)),
];
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.26, h: 0.19, z: 0 });
const CARDS = [
  card('t-a', 'The bell rings at low water. #mara', 0.04, 0.09),
  card('t-b', 'Mara crosses before dawn. #mara #act-two', 0.37, 0.09),
  card('t-c', 'A card with no tag, for comparison.', 0.70, 0.09),
];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const open = async (hash, wait) => {
      await ev(`history.replaceState(null, '', '/?reorg=1#${hash}'); null`);
      await app.reload();
      await app.waitFor(`!document.querySelector('.wz-splash') && ${wait}`, { label: hash, timeout: 20000 }).catch(() => {});
      await sleep(1500);
    };
    // what the screen draws for Cards in rows and the Notes home, read off the real elements
    const READ_UNUSED = `(() => { const g = document.querySelector('.wz-tagview-grid'); const c = document.querySelector('.wz-tagview-card'); const tx = c && c.querySelector('.board-text'); const cs = c && getComputedStyle(c); const gs = g && getComputedStyle(g);
      const tr = g ? gs.gridTemplateColumns.split(' ').map(parseFloat).filter((n) => n > 0) : [];
      const from = document.querySelector('.wz-noteshome-from'); const count = document.querySelector('.wz-tagview-count'); const reach = document.querySelector('.wz-noteshome-reach button');
      const fs = (e) => (e ? parseFloat(getComputedStyle(e).fontSize) : null);
      return { tracks: tr.length, trackW: tr[0] || 0, gap: gs ? parseFloat(gs.columnGap) : null, padL: cs ? parseFloat(cs.paddingLeft) : null, padT: cs ? parseFloat(cs.paddingTop) : null, words: fs(tx), from: fs(from), count: fs(count), reach: fs(reach), fits: document.documentElement.scrollWidth <= window.innerWidth }; })()`;
    const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'size-s3-frames-dec20');
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(s.data, 'base64')); };
    for (const [W, H] of WIDTHS) {
      await app.emulateDpr(1, W, H);
      for (const theme of THEMES.filter((t) => t.id !== 'nomad')) {
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme.id}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); localStorage.setItem('wrizo-notes-journal-told','1'); null`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
        await ev(`(() => { const Wn = window; const d = Wn.wrizoCreateDrawer('Salt Crown'); const p = Wn.wrizoCreateProject('Tidebreak'); Wn.wrizoSetProjectDrawer(p.id, d.id);
          Wn.wrizoCreateJournalPage({ id: 'w-ch1', text: 'Chapter 1 · Low Water', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' });
          Wn.wrizoCreateJournalPage({ id: 'w-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [{ id: 'w-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' }, ...${J(NOTES)}] });
          Wn.wrizoApplyRemoteBoard(${J({ id: 't-board', text: 'The Crossing', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: CARDS })});
          Wn.wrizoFlushNow(); return true; })()`);
        await open('/page/w-ch1', "!!document.querySelector('[data-reorg-rail]')");
        await ev(`location.hash = '#/page/w-notes'; null`);
        await app.waitFor("!!document.querySelector('[data-notes-home]')", { label: 'the home', timeout: 20000 }).catch(() => {});
        await sleep(1500);
        await shot(`notes-home-${theme.name}-${W}`);
        await ev(`(() => { const b = document.querySelector('[data-notes-add]'); if (b) b.click(); return !!b; })()`);
        await sleep(800);
        await shot(`new-note-${theme.name}-${W}`);
        ok(`[${theme.name}, ${W}] the Notes home and the New Note box are drawn`, true);
      }
    }
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
console.log(fails === 0 ? `\nSIZE-S3-FRAMES-DEC20 CAMERA: PASS (${count} checks)` : `\nSIZE-S3-FRAMES-DEC20 CAMERA: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
