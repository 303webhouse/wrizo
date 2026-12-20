// CAMERA (never merged) FOR POLISH S3: THE NOTES HOME SELECTION BAR AS A PICTURE (Fable, Dec 20, 9:47 am, item 3: "drive a selection and take the selection bar's frame at 2560 and 1366, one theme is enough").
// Machina; two notes are picked by a click on each; the bar (.wz-tagview-bar) is read and photographed. The table: 52 high, words 15 at 2560; 40 high, words 12 at 1366 (the floor keeps today's 44 and 12.5).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };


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
    const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'size-selbar-dec20');
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(s.data, 'base64')); };
    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      await app.emulateDpr(1, W, H);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); localStorage.setItem('wrizo-notes-journal-told','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
      await ev(`(() => { const Wn = window; const d = Wn.wrizoCreateDrawer('Salt Crown'); const p = Wn.wrizoCreateProject('Tidebreak'); Wn.wrizoSetProjectDrawer(p.id, d.id);
        Wn.wrizoCreateJournalPage({ id: 'w-ch1', text: 'Chapter 1 · Low Water', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' });
        Wn.wrizoCreateJournalPage({ id: 'w-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [{ id: 'w-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' }, ...${J(NOTES)}] });
        Wn.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1#/page/w-ch1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('[data-reorg-rail]')", { label: 'page', timeout: 20000 }).catch(() => {});
      await sleep(1500);
      await ev(`location.hash = '#/page/w-notes'; null`);
      await app.waitFor("!!document.querySelector('[data-notes-home]')", { label: 'the home', timeout: 20000 }).catch(() => {});
      await sleep(1500);
      await ev(`(() => { const c = [...document.querySelectorAll('[data-note-card]')].slice(0, 2); c.forEach((e) => e.click()); return c.length; })()`);
      await sleep(800);
      const bar = await ev(`(() => { const b = document.querySelector('[data-view-bar]'); if (!b) return null; const r = b.getBoundingClientRect(); const s = b.querySelector('[data-view-many]'); const btn = b.querySelector('button'); const bs = btn && btn.getBoundingClientRect();
        return { h: Math.round(r.height), w: Math.round(r.width), words: parseFloat(getComputedStyle(s).fontSize), btn: bs ? [Math.round(bs.width), Math.round(bs.height)] : null, fits: document.documentElement.scrollWidth <= innerWidth, inView: r.bottom <= innerHeight && r.top >= 0 }; })()`);
      console.log(`ROW  ${W}  the selection bar  ${J(bar)}`);
      ok(`[machina, ${W}] a selection makes the bar and it is on the screen`, !!bar && bar.fits && bar.inView, bar);
      await shot(`selection-bar-machina-${W}`);
    }
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
console.log(fails === 0 ? `\nSIZE-SELBAR-DEC20 CAMERA: PASS (${count} checks)` : `\nSIZE-SELBAR-DEC20 CAMERA: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
