// INK: FRAMES OF THE NOTES HOME (Fable's order, Dec 17, 1:51 pm: frames with each tip). The home in each theme, day and night, two notes selected so the bar shows (the picture R3). Shot on Actions from the tip named in the report. A camera, not for a train.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const THEMES = [
  { id: 'plateau', name: 'arbor', attr: 'data-arbor2-room', read: { day: 'day', night: 'night' } },
  { id: 'machina', name: 'machina', attr: 'data-machina2-room', read: { day: 'light', night: 'dark' } },
  { id: 'flux', name: 'flux', attr: 'data-page', read: { day: 'light', night: 'dark' } },
  { id: 'nomad', name: 'nomad', attr: 'data-nomad-room', read: { day: 'light', night: 'dark' } },
];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const ago = (hours) => new Date(Date.now() - hours * 3600 * 1000).toISOString();
const note = (id, y, text, madeAt, from) => ({ id, kind: 'text', text, x: 0.05, y, w: 0.3, h: 0.08, z: 1, madeAt, updatedAt: madeAt, ...(from ? { fromPage: from } : {}) });
const NOTES = [
  note('h-a', 0.0, "Odren's coat: salt dried white on the shoulders. Use it when he meets them at the bell tower. #ch3 #odren", ago(1), 'h-ch1'),
  note('h-b', 0.1, 'What if the Warden was a diver from Corrow, once? The one who did not come up. #idea #warden', ago(3), 'h-ch1'),
  note('h-c', 0.2, 'Bell tower scene needs: #ch3\n[x] the guild coat\n[ ] the night tide\n[ ] Old Fen ringing, slow strokes', ago(27), 'h-ch3'),
  note('h-d', 0.3, 'Ilse cannot swim. Nobody in Corrow knows, not even Odren. #ilse #idea', ago(30), null),
  note('h-e', 0.4, 'Tolling is slow strokes for the dead. What do you ring for come home? Check. #research', ago(24 * 6), 'h-ch1'),
  note('h-f', 0.5, 'Book Two opens in drought: the sea never came back. #book2 #idea', ago(24 * 9), null),
  note('h-g', 0.6, 'Names for Guild captains: Hask, Brey, Tamar, Quill. #names', ago(24 * 12), null),
  note('h-h', 0.7, 'Ask Rae about the pacing of the bargain scene. #todo', ago(24 * 40), 'h-ch3'),
];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-home-frames-2560-dec17-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const open = async (hash, wait) => {
      await ev(`history.replaceState(null, '', '/?reorg=1#${hash}'); null`);
      await app.reload();
      await app.waitFor(`!document.querySelector('.wz-splash') && ${wait}`, { label: hash, timeout: 20000 }).catch(() => {});
      await sleep(1800);
    };
    fs.mkdirSync(FRAMES, { recursive: true });
    await app.emulateDpr(1, 2560, 1250);
    for (const theme of THEMES) {
      for (const [label, attr] of ROOMS) {
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme.id}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); localStorage.setItem('wrizo-notes-journal-told','1'); null`);
        await open('/', "typeof window.wrizoCreateJournalPage === 'function'");
        await ev(`(() => {
          const W = window;
          const d = W.wrizoCreateDrawer('Salt Crown');
          const p = W.wrizoCreateProject('Tidebreak');
          W.wrizoSetProjectDrawer(p.id, d.id);
          W.wrizoCreateJournalPage({ id: 'h-ch1', text: 'Chapter 1 · Low Water', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' });
          W.wrizoCreateJournalPage({ id: 'h-ch3', text: 'Chapter 3 · Under the Wreck', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' });
          W.wrizoCreateJournalPage({ id: 'h-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [{ id: 'h-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' }, ...${J(NOTES)}] });
          W.wrizoFlushNow();
          return true;
        })()`);
        await open('/page/h-ch1', "!!document.querySelector('[data-reorg-rail]')");
        await ev(`location.hash = '#/page/h-notes'; null`);
        await app.waitFor("!!document.querySelector('[data-notes-home]')", { label: 'the home', timeout: 20000 }).catch(() => {});
        await sleep(1500);
        await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: '${attr}' }); null` : `document.documentElement.setAttribute('data-room', '${attr}'); null`);
        await sleep(1200);
        await ev(`['h-a', 'h-c'].forEach((id) => document.querySelector('[data-note-card="' + id + '"]')?.click()); null`);
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2500, y: 1200 });
        await sleep(3000);
        const seen = await ev(`({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('${theme.attr}'), shown: document.querySelectorAll('[data-notes-home] [data-note-card]').length, count: (document.querySelector('[data-notes-count]')?.textContent || '').trim(), many: (document.querySelector('[data-view-many]')?.textContent || '').trim(), crumb: (document.querySelector('.reorg-top .reorg-top-names')?.textContent || '').trim() })`);
        const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(FRAMES, `notes-home-${theme.name}-${label}.png`), Buffer.from(s.data, 'base64'));
        ok(`[${theme.name}, ${label}] the home is drawn in this theme and room: its crumb, the notes from this Project, two selected`, seen.theme === theme.id && seen.room === theme.read[label] && seen.crumb === 'Notes' && seen.shown === 5 && seen.count === '5 notes' && seen.many === '2 selected', seen);
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 8;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nNOTES-HOME-FRAMES-2560-DEC17 VERIFY: PASS (${count} checks)` : `\nNOTES-HOME-FRAMES-2560-DEC17 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
