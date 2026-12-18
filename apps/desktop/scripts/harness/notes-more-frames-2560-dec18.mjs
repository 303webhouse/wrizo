// INK: THREE MORE NOTES SCREENS AT 2560 x 1250 (Fable, Dec 18, 12:52 am, item 2): the home's list view; the Move and Make Plan Rows choosers; the empty states. Each theme, day and night. Frames only, no build. A camera, not for a train.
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
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-more-frames-2560-dec18-frames');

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
          W.wrizoCreateJournalPage({ id: 'h-plan', text: 'Plan for Low Water', source: 'page', origin: 'project', pageType: 'board', projectId: p.id });
          W.wrizoPatchEntry('h-ch1', { planBoardId: 'h-plan' });
          W.wrizoCreateJournalPage({ id: 'h-board', text: 'The Crossing', source: 'page', origin: 'loose', pageType: 'board' });
          const q = W.wrizoCreateProject('Empty Tide');
          W.wrizoSetProjectDrawer(q.id, d.id);
          W.wrizoCreateJournalPage({ id: 'h-e1', text: 'Chapter 1 · Nothing Yet', projectId: q.id, source: 'page', origin: 'project', pageType: 'chapter' });
          W.wrizoFlushNow();
          return true;
        })()`);
        await open('/page/h-ch1', "!!document.querySelector('[data-reorg-rail]')");
        await ev(`location.hash = '#/page/h-notes'; null`);
        await app.waitFor("!!document.querySelector('[data-notes-home]')", { label: 'the home', timeout: 20000 }).catch(() => {});
        await sleep(1500);
        await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: '${attr}' }); null` : `document.documentElement.setAttribute('data-room', '${attr}'); null`);
        await sleep(1200);
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2500, y: 1200 });
        const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, `${name}-${theme.name}-${label}.png`), Buffer.from(s.data, 'base64')); };
        const click = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);
        // 1. the list view
        await click('[data-notes-view="list"]');
        await sleep(1500);
        const list = await ev(`(() => { const r = [...document.querySelectorAll('[data-notes-home] [data-note-card]')].map((e) => Math.round(e.getBoundingClientRect().left)); const c = document.querySelector('[data-notes-home] [data-note-card]'); return { n: r.length, columns: new Set(r).size, w: c ? Math.round(c.getBoundingClientRect().width) : 0 }; })()`);
        await shot('notes-list');
        await click('[data-notes-view="grid"]');
        await sleep(800);
        // 2. the Move chooser, and 3. the Make Plan Rows chooser, with two notes picked
        await ev(`['h-a', 'h-c'].forEach((id) => document.querySelector('[data-note-card="' + id + '"]')?.click()); null`);
        await sleep(600);
        await click('[data-notes-home] [data-view-act="move"]');
        await sleep(900);
        const move = await ev(`({ open: !!document.querySelector('[data-notes-home] [data-view-choose]'), rows: document.querySelectorAll('[data-notes-home] [data-view-choice]').length })`);
        await shot('notes-move');
        await click('[data-notes-home] [data-view-act="rows"]');
        await sleep(900);
        const rows = await ev(`({ open: !!document.querySelector('[data-notes-home] [data-view-choose="rows"]'), plans: document.querySelectorAll('[data-notes-home] [data-view-choice]').length })`);
        await shot('notes-rows');
        // 4. the empty state: a Project with no notes of its own (This Project)
        await ev(`location.hash = '#/page/h-e1'; null`);
        await sleep(1500);
        await ev(`location.hash = '#/page/h-notes'; null`);
        await app.waitFor("!!document.querySelector('[data-notes-home]')", { label: 'the home again', timeout: 20000 }).catch(() => {});
        await sleep(1500);
        const none = await ev(`({ line: (document.querySelector('[data-notes-home] .wz-tagview-none')?.textContent || '').trim(), count: (document.querySelector('[data-notes-count]')?.textContent || '').trim() })`);
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2500, y: 1200 });
        await sleep(800);
        await shot('notes-empty');
        const seen = await ev(`({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('${theme.attr}') })`);
        ok(`[${theme.name}, ${label}] the list view is one column, the Move and Make Plan Rows choosers open with her places, and a Project with no notes says so`, seen.theme === theme.id && seen.room === theme.read[label] && list.n === 5 && list.columns === 1 && move.open && move.rows >= 1 && rows.open && rows.plans >= 1 && /no notes/i.test(none.line), { seen, list, move, rows, none });
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 8;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nNOTES-MORE-FRAMES-2560-DEC18 VERIFY: PASS (${count} checks)` : `\nNOTES-MORE-FRAMES-2560-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
