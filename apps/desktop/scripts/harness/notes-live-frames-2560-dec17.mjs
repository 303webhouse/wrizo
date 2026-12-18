// INK: FRAMES OF THE TAGS AS L87 SHIPS THEM (Fable's order, Dec 17, 8:28 am: one Board in each theme, day and night, for Nick). Cut on b854f600b, the live sha. A camera, not for a train.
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
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.26, h: 0.19, z: 0 });
const CARDS = [
  card('t-a', 'The bell rings at low water and nobody owns up to it. #odren', 0.04, 0.09),
  card('t-b', '[ ] find out who holds the guild key #todo', 0.37, 0.09),
  card('t-c', 'Mara crosses before dawn. She counts the steps. #mara #act-two', 0.70, 0.09),
  card('t-d', '[x] move the letter to chapter three #todo #mara', 0.20, 0.42),
  card('t-e', 'A card with no tag, for comparison.', 0.53, 0.42),
];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-live-frames-2560-dec17-frames');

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
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme.id}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null`);
        await open('/', "typeof window.wrizoApplyRemoteBoard === 'function'");
        await ev(`window.wrizoApplyRemoteBoard(${J({ id: 't-board', text: 'The Crossing', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: CARDS })}); window.wrizoFlushNow(); null`);
        await open('/page/t-board', "document.querySelectorAll('.board-canvas .board-box[data-box-id] .board-text').length >= 5");
        await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: '${attr}' }); null` : `document.documentElement.setAttribute('data-room', '${attr}'); null`);
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1300, y: 720 });
        await sleep(3500);
        const seen = await ev(`({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('${theme.attr}'), chips: [...document.querySelectorAll('.board-canvas .wz-tag')].map((c) => c.dataset.tag).sort(), boxes: document.querySelectorAll('.board-canvas .wz-tick-box').length })`);
        const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(FRAMES, `tags-${theme.name}-${label}.png`), Buffer.from(s.data, 'base64'));
        // the tag's own view (the route L87 ships), the same theme and room, for the 2560 reading of it
        await open('/tags/mara', 'true');
        await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: '${attr}' }); null` : `document.documentElement.setAttribute('data-room', '${attr}'); null`);
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2500, y: 1200 });
        await sleep(2500);
        const tv = await app.cdp('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(FRAMES, `tagview-${theme.name}-${label}.png`), Buffer.from(tv.data, 'base64'));
        ok(`[${theme.name}, ${label}] the Board is drawn in this theme and room, with its chips and its two boxes`, seen.theme === theme.id && seen.room === theme.read[label] && J(seen.chips) === J(['act-two', 'mara', 'mara', 'odren', 'todo', 'todo']) && seen.boxes === 2, seen);
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 8;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nNOTES-LIVE-FRAMES-2560-DEC17 VERIFY: PASS (${count} checks)` : `\nNOTES-LIVE-FRAMES-2560-DEC17 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
