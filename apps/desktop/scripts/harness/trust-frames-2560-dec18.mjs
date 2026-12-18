// TRUST: FRAMES AT 2560 x 1250 (Fable's order, Dec 17, 11:35 pm item 3: "the Notes tab in the Back menu first"; Nick's baseline, 8:31 pm). A camera, not a check of the app: it takes pictures, in each theme and each room, of
//   the Back menu's Notes tab (From This Page, Boards and Sources under it), New Note's Kept line, the once-only line about the Journal's move, and Settings' pop-out (Download Everything, Delete My Account).
// Run on Actions with the harness's own window; it is not for a train.   node apps/desktop/scripts/harness/trust-frames-2560-dec18.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const THEMES = [
  { id: 'plateau', name: 'arbor', attr: 'data-arbor2-room', read: { day: 'day', night: 'night' } },
  { id: 'machina', name: 'machina', attr: 'data-machina2-room', read: { day: 'light', night: 'dark' } },
  { id: 'flux', name: 'flux', attr: 'data-page', read: { day: 'light', night: 'dark' } },
  { id: 'nomad', name: 'nomad', attr: 'data-nomad-room', read: { day: 'light', night: 'dark' } },
];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const ago = (ms) => new Date(Date.now() - ms).toISOString();
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-2560-dec18-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    fs.mkdirSync(FRAMES, { recursive: true });
    await app.emulateDpr(1, 2560, 1250);
    for (const theme of THEMES) {
      for (const [label, attr] of ROOMS) {
        const tag = `${theme.name}-${label}`;
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme.id}'); ${theme.id === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
        await ev(`(() => { const W = window;
          const dr = W.wrizoCreateDrawer('Salt Crown'); const pr = W.wrizoCreateProject('Tidebreak'); W.wrizoSetProjectDrawer(pr.id, dr.id);   // a Doc of her own (a Project): only a made Doc keeps Sources
          W.wrizoCreateJournalPage({ id: 'fr-ch1', text: 'Salt on his coat when he came in, and the lamp already lit. She did not ask where he had been.', createdAt: '2026-04-01T00:00:00.000Z', projectId: pr.id, origin: 'project', source: 'page', pageType: 'chapter' });
          W.wrizoCreateJournalPage({ id: 'fr-ch2', text: 'The bell tower, the second morning.', createdAt: '2026-04-02T00:00:00.000Z', projectId: pr.id, origin: 'project', source: 'page', pageType: 'chapter' });
          W.wrizoCreateJournalPage({ id: 'fr-src', text: 'Tide tables for the Corrow coast', createdAt: '2026-04-03T00:00:00.000Z', origin: 'loose', source: 'page' });
          W.wrizoCreateJournalPage({ id: 'fr-world', text: 'The Salt Coast', createdAt: '2026-04-04T00:00:00.000Z', origin: 'loose', source: 'page', pageType: 'board', boxes: [] });
          W.wrizoCreateJournalPage({ id: 'fr-j1', text: 'Monday, early', origin: 'journal', source: 'page' });
          W.wrizoCreateJournalPage({ id: 'fr-j2', text: 'Tuesday, late', origin: 'journal', source: 'page' });
          W.wrizoCreateJournalPage({ id: 'fr-notes', text: 'Notes', origin: 'system', source: 'page', pageType: 'board', boxes: [
            { id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-12-01T00:00:00.000Z' },
            { id: 'n1', kind: 'text', x: 0.05, y: 0.06, w: 0.3, h: 0.1, z: 1, text: 'Odren coat, salt dried white on the shoulders #ch3', madeAt: '${ago(3 * 86400000)}', fromPage: 'fr-ch1' },
            { id: 'n2', kind: 'text', x: 0.05, y: 0.19, w: 0.3, h: 0.1, z: 2, text: 'What if the Warden was a diver from Corrow, and nobody in the village knew', madeAt: '${ago(5400000)}', fromPage: 'fr-ch1' },
            { id: 'n3', kind: 'text', x: 0.05, y: 0.32, w: 0.3, h: 0.1, z: 3, text: 'The bell tolls slow for the dead', madeAt: '${ago(7200000)}', fromPage: 'fr-ch2' },
          ] });
          W.wrizoFlushNow(); return true; })()`);
        await ev(`localStorage.setItem('wrizo-mode-page-fr-ch1', 'drafting'); history.replaceState(null, '', '/?reorg=1${theme.id === 'nomad' ? '&nomad=1' : ''}#/page/fr-ch1'); null`);
        await app.reload();
        await app.waitFor("!!document.querySelector('[data-reorg-rail]') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {});
        await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: '${attr}' }); null` : `document.documentElement.setAttribute('data-room', '${attr}'); null`);
        await sleep(1800);

        // the seam for a Doc's Sources exists only under ?reorg=1, so the two assets are added here, once the page is up (as reorg-arbor-back-live does)
        const added = await ev("(() => { const D = window.wrizoDocSettings; if (!D) return null; const r = [D.addAsset('fr-ch1', { entryId: 'fr-src' }), D.addAsset('fr-ch1', { entryId: 'fr-world' })]; window.wrizoFlushNow(); return r; })()");
        await sleep(600);
        if (!added) ok(`[${tag}] the Sources seam is there`, false, added);

        // 1. the Notes tab
        if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await ev("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(900); }
        await ev("document.querySelector('#wz-tutor-tab-links')?.click(); null");
        await app.waitFor("!!document.querySelector('[data-notes-here]')", { label: 'From This Page', timeout: 10000 }).catch(() => {});
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2500, y: 1200 });
        await sleep(1200);
        const tab = await ev(`(() => { const r = document.querySelector('.wz-tutor-panel')?.getBoundingClientRect(); const rows = document.querySelectorAll('[data-notes-here-row]').length; return { theme: document.documentElement.getAttribute('data-theme'), rows, w: r ? Math.round(r.width) : 0, sources: !!document.querySelector('[data-back-assets]'), assets: (/Sources\\s*\\(2\\)/.exec((document.querySelector('[data-back-assets]')?.textContent || '').replace(/\\s+/g, ' ')) ? 2 : 0) }; })()`);
        await shot(`notes-tab-${tag}.png`);
        ok(`[${tag}] the Notes tab at 2560 x 1250 (From This Page, Sources under it)`, tab.theme === theme.id && tab.rows === 2 && tab.sources && tab.assets >= 2, tab);

        // 2. New Note's Kept line
        await ev("document.querySelector('#wz-tutor-tab-tutor')?.click(); null");
        await ev(`window.dispatchEvent(new CustomEvent('wrizo:new-note')); null`);
        await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'the box', timeout: 6000 }).catch(() => {});
        await sleep(300);
        await ev(`document.querySelector('[data-new-note] textarea')?.focus(); null`);
        await app.type('A line jotted at the big size #size');
        await sleep(300);
        await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: 2 });
        await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: 2 });
        await sleep(900);
        const kept = await ev(`(() => { const l = document.querySelector('.wz-note-line'); return l ? (l.textContent || '').replace(/\\s+/g, ' ').trim() : null; })()`);
        await shot(`notes-kept-${tag}.png`);
        ok(`[${tag}] New Note's Kept line is on screen`, !!kept, kept);

        // 3. the once-only line about the move
        await ev('window.wrizoNotes.unmark(); window.wrizoNotes.move(); null');
        await app.reload();
        await app.waitFor("!!document.querySelector('[data-notes-moved]') && !document.querySelector('.wz-splash')", { label: 'the line about the move', timeout: 25000 }).catch(() => {});
        await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: '${attr}' }); null` : `document.documentElement.setAttribute('data-room', '${attr}'); null`);
        await sleep(1200);
        const moved = await ev(`(() => { const l = document.querySelector('[data-notes-moved]'); return l ? (l.textContent || '').replace(/\\s+/g, ' ').trim() : null; })()`);
        await shot(`notes-moved-${tag}.png`);
        ok(`[${tag}] the line about the Journal's move is on screen`, !!moved, moved);

        // 4. Settings' pop-out
        await ev(`document.querySelector('[data-reorg-rail] [data-category="settings"]')?.click(); null`);
        await app.waitFor("!!document.querySelector('.wz-cascade-panel[data-category=\"settings\"]')", { label: 'Settings pop-out', timeout: 8000 }).catch(() => {});
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2500, y: 1200 });
        await sleep(1200);
        const st = await ev(`(() => { const p = document.querySelector('.wz-cascade-panel[data-category="settings"]'); return p ? { w: Math.round(p.getBoundingClientRect().width), text: (p.textContent || '').replace(/\\s+/g, ' ').slice(0, 160) } : null; })()`);
        await shot(`settings-popout-${tag}.png`);
        ok(`[${tag}] Settings' pop-out is on screen`, !!st, st);
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 32;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nTRUST-FRAMES-2560-DEC18 VERIFY: PASS (${count} checks)` : `\nTRUST-FRAMES-2560-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
