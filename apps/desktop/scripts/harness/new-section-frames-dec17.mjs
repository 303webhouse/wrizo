// INK: FRAMES OF THE NEW SECTION (Fable's order, Dec 17, 8:32 pm: 2560 x 1250 first, then 1366 x 768). In each theme, day and night: the Front menu's Parts tab with three Sections; "+ New Section" pressed (the name field has the
// cursor, the blank page beside it); the name typed and kept; the first words written. A camera, not a gate: it checks only that the picture it took is the one it names. Run on Actions:  node apps/desktop/scripts/harness/new-section-frames-dec17.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got)}`}`); };
const THEMES = [
  { id: 'plateau', name: 'arbor', attr: 'data-arbor2-room', read: { day: 'day', night: 'night' } },
  { id: 'machina', name: 'machina', attr: 'data-machina2-room', read: { day: 'light', night: 'dark' } },
  { id: 'flux', name: 'flux', attr: 'data-page', read: { day: 'light', night: 'dark' } },
  { id: 'nomad', name: 'nomad', attr: 'data-nomad-room', read: { day: 'light', night: 'dark' } },
];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'new-section-frames-dec17-frames');

const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((n) => n.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return { x, y, reached: !!hit && (hit === e || e.contains(hit)) }; })()`);
  if (!at || !at.reached) return false;
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
  return true;
};
const READ = `(() => { const p = document.querySelector('.wz-sliver-panel'); const rows = p ? [...p.querySelectorAll('[data-part-row]')].filter((r) => r.getBoundingClientRect().width > 1).map((r) => { const n = r.querySelector('.reorg-parts-name'); return ((n && (n.value || n.placeholder || n.textContent)) || '').trim(); }) : []; const ae = document.activeElement; return { theme: document.documentElement.getAttribute('data-theme'), rows, onRow: !!ae && !!ae.closest('[data-part-row]'), onPage: !!ae && ae.classList.contains('forward-only-editor') }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    fs.mkdirSync(FRAMES, { recursive: true });
    for (const theme of THEMES) {
      for (const [label, attr] of ROOMS) {
        for (const [w, h] of [[2560, 1250], [1366, 768]]) {
          const tag = `[${theme.name} ${label} ${w}]`;
          await app.emulateDpr(1, w, h);
          await app.goto('/');
          await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme.id}'); ${theme.id === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
          await app.reload();
          await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
          await ev(`(() => { const Wd = window; const p = Wd.wrizoCreateProject('The Mill');
            const lines = ['The ferry crossed the wide grey water slowly while every passenger waited for the light to change.', 'Marta kept the lamp low and the ledger closed, as she had since the week the river rose.', 'By morning the mill wheel had turned twice, and nobody had touched it.'];
            for (let i = 0; i < 3; i += 1) Wd.wrizoCreateJournalPage({ id: 'ns-' + i, text: lines[i], createdAt: new Date(Date.now() + i).toISOString(), source: 'page', origin: 'project', projectId: p.id, orderIndex: i, pageSettings: { name: ['The Crossing', 'The Ledger', 'The Wheel'][i] } });
            Wd.wrizoFlushNow(); return p.id; })()`);
          await ev(`localStorage.setItem('wrizo-mode-page-ns-2', 'drafting'); history.replaceState(null, '', '/?reorg=1${theme.id === 'nomad' ? '&nomad=1' : ''}#/page/ns-2'); null`);
          await app.reload();
          await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {});
          await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: '${attr}' }); null` : `document.documentElement.setAttribute('data-room', '${attr}'); null`);
          await sleep(1800);
          let opened = await press(app, '.wz-sliver-grip'); await sleep(1100);
          if (!opened || !(await ev("!!document.querySelector('.wz-sliver-panel [data-parts-new], #wz-sliver-tab-parts')"))) { await app.keyCombo('['); await sleep(1100); }
          await press(app, '#wz-sliver-tab-parts'); await sleep(1400);
          await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(w * 0.95), y: Math.round(h * 0.95) });
          const a = await ev(READ);
          if (w === 2560) await shot(`new-section-${theme.name}-${label}-a-before.png`);
          await press(app, '[data-parts-new]'); await sleep(2200);
          await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(w * 0.95), y: Math.round(h * 0.95) });
          const b = await ev(READ);
          await shot(`new-section-${theme.name}-${label}-${w}-b-pressed.png`);
          ok(`${tag} before: three Sections, then "+ New Section" pressed: a fourth row with the cursor in it, the menu open`, a.theme === theme.id && a.rows.length === 3 && b.rows.length === 4 && b.onRow, { a, b });
          if (w !== 2560) continue;
          await app.typeKeys('Low Water'); await sleep(400); await app.key('Enter'); await sleep(900);
          const c = await ev(READ);
          await shot(`new-section-${theme.name}-${label}-${w}-c-named.png`);
          await app.typeKeys('The tide went out before dawn.'); await sleep(1600);
          const d = await ev(READ);
          await shot(`new-section-${theme.name}-${label}-${w}-d-written.png`);
          ok(`${tag} named, then written: the row reads "Low Water", the cursor on the page, the menu still open`, c.rows[3] === 'Low Water' && c.onPage && d.rows[3] === 'Low Water' && d.rows.length === 4, { c, d });
        }
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 24;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nNEW-SECTION-FRAMES-DEC17 VERIFY: PASS (${count} checks)` : `\nNEW-SECTION-FRAMES-DEC17 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
