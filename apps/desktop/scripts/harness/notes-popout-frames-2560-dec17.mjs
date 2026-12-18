// INK: FRAMES OF THE NOTES POP-OUT AND THE NEW NOTE BOX (Fable's order, Dec 17, 1:51 pm: frames with each tip). In each theme, day and night: the pop-out with its search, Tags and "N new" (the picture R1); the pop-out with "#" in the search; the box with "#od" and her tags under the caret (R5). Shot on Actions from the tip named in the report. A camera, not for a train.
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
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-popout-frames-2560-dec17-frames');
const PANEL = '.wz-cascade-panel[data-category="journal"]';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    fs.mkdirSync(FRAMES, { recursive: true });
    await app.emulateDpr(1, 2560, 1250);
    for (const theme of THEMES) {
      for (const [label, attr] of ROOMS) {
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme.id}'); localStorage.setItem('wrizo-notes-journal-told','1'); localStorage.setItem('wrizo-notes-opened', '${ago(2)}'); null`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
        await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('Salt Crown'); const p = W.wrizoCreateProject('Tidebreak'); W.wrizoSetProjectDrawer(p.id, d.id);
          W.wrizoCreateJournalPage({ id: 'p-ch1', text: 'Chapter 1 · Low Water', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' }); W.wrizoFlushNow(); return true; })()`);
        await ev(`history.replaceState(null, '', '/?reorg=1#/page/p-ch1'); null`);
        await app.reload();
        await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
        await sleep(1800);
        for (const w of ["Odren's coat: salt dried white on the shoulders. #ch3 #odren", 'What if the Warden was a diver from Corrow, once? #idea #warden #odren', 'Bell tower scene needs the night tide. #ch3', 'Names for Guild captains: Hask, Brey, Tamar. #names']) {
          await ev(`window.wrizoNotes.add(${JSON.stringify(w)}); null`);
          await sleep(250);
        }
        await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: '${attr}' }); null` : `document.documentElement.setAttribute('data-room', '${attr}'); null`);
        await sleep(1200);
        await ev(`document.querySelector('[data-reorg-rail] [data-category="journal"]')?.click(); null`);
        await app.waitFor(`!!document.querySelector('${PANEL}')`, { label: 'the pop-out', timeout: 8000 }).catch(() => {});
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2500, y: 1200 });
        await sleep(1500);
        const pop = await ev(`(() => { const p = document.querySelector('${PANEL}'); return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('${theme.attr}'), field: !!p?.querySelector('[data-notes-search]'), hint: (p?.querySelector('[data-notes-search-hint]')?.textContent || '').trim(), tags: (p?.querySelector('[data-notes-tags]')?.textContent || '').replace(/\\s+/g, ' ').trim(), fresh: (p?.querySelector('[data-notes-new-count]')?.textContent || '').trim(), line: (p?.querySelector('[data-notes-new-line]')?.textContent || '').trim() }; })()`);
        await shot(`notes-popout-${theme.name}-${label}.png`);
        await ev(`(() => { const f = document.querySelector('${PANEL} [data-notes-search]'); f.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(f, '#'); f.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
        await sleep(900);
        const tagRows = await ev(`document.querySelectorAll('${PANEL} [data-notes-tag]').length`);
        await shot(`notes-popout-hash-${theme.name}-${label}.png`);
        await ev("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null");
        await sleep(600);
        await ev(`window.dispatchEvent(new CustomEvent('wrizo:new-note')); null`);
        await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'the box', timeout: 6000 }).catch(() => {});
        await sleep(400);
        await ev(`document.querySelector('[data-new-note] textarea')?.focus(); null`);
        await app.type('The coat again, and #od');
        await sleep(900);
        const box = await ev(`(() => { const p = document.querySelector('.wz-tag-picker'); return p ? { rows: [...p.querySelectorAll('[data-tag-offer]')].map((r) => r.dataset.tagOffer), fresh: !!p.querySelector('[data-tag-new]') } : null; })()`);
        await shot(`notes-box-${theme.name}-${label}.png`);
        ok(`[${theme.name}, ${label}] the pop-out holds its search, Tags and "2 new"? and the box offers her tags under "#od"`, pop.theme === theme.id && pop.room === theme.read[label] && pop.field && pop.hint === '#' && /^Tags\s*\d/.test(pop.tags) && /^4 new$/.test(pop.fresh) && /last opened Notes/.test(pop.line) && tagRows >= 4 && !!box && box.rows.join() === 'odren' && box.fresh, { pop, tagRows, box });
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 8;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nNOTES-POPOUT-FRAMES-2560-DEC17 VERIFY: PASS (${count} checks)` : `\nNOTES-POPOUT-FRAMES-2560-DEC17 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
