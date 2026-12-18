// TRUST: FRAMES OF THE BARS AT 2560 x 1250 (Fable, Dec 18, 11:06 am: frames at 2560 first, all four themes, day and night). A camera, not a check of the app. Per theme and room, three pictures:
//   bars-typing-*    the Page after she types: the bars faded
//   bars-moved-*     the same Page after a move of the mouse: the bars back, and no ember dot
//   bars-settings-*  Settings' pop-out with the one switch, "Fade the menus while I type"
// Run: node apps/desktop/scripts/harness/trust-frames-bars-2560-dec18.mjs (Actions; not for a train).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const THEMES = [
  { id: 'plateau', name: 'arbor', read: { day: 'day', night: 'night' }, attr: 'data-arbor2-room' },
  { id: 'machina', name: 'machina', read: { day: 'light', night: 'dark' }, attr: 'data-machina2-room' },
  { id: 'flux', name: 'flux', read: { day: 'light', night: 'dark' }, attr: 'data-page' },
  { id: 'nomad', name: 'nomad', read: { day: 'light', night: 'dark' }, attr: 'data-nomad-room' },
];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-bars-2560-dec18-frames');
const TEXT = 'Salt on his coat when he came in, and the lamp already lit. She did not ask where he had been.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    const writing = () => ev("document.documentElement.hasAttribute('data-wz-writing')");
    const until = async (want, ms = 1800) => { const end = Date.now() + ms; let v = await writing(); while (v !== want && Date.now() < end) { await sleep(100); v = await writing(); } return v === want; };
    fs.mkdirSync(FRAMES, { recursive: true });
    await app.emulateDpr(1, 2560, 1250);
    for (const theme of THEMES) {
      for (const [label, room] of ROOMS) {
        const tag = `${theme.name}-${label}`;
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme.id}'); ${theme.id === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} true`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
        await ev(`window.wrizoCreateJournalPage({ id: 'fb-a', text: ${JSON.stringify(TEXT)}, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-fb-a', 'drafting'); window.wrizoFlushNow(); history.replaceState(null, '', '/${theme.id === 'nomad' ? '?nomad=1' : ''}#/page/fb-a'); true`);
        await app.reload();
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {});
        await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: '${theme.read[label]}' }); true` : `document.documentElement.setAttribute('data-room', '${theme.read[label]}'); true`);
        await sleep(1500);
        await app.mouseMove(1280, 700);
        await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
        await app.type(' The words keep coming.');
        const faded = await until(true);
        await sleep(2500);
        await shot(`bars-typing-${tag}.png`);
        ok(`[${tag}] the bars fade while she types`, faded, await writing());

        await app.mouseMove(1300, 720); await app.mouseMove(1380, 760);
        const back = await until(false, 1500);
        await sleep(1800);
        const dots = await ev("document.querySelectorAll('.chrome-handle').length");
        await shot(`bars-moved-${tag}.png`);
        ok(`[${tag}] a move of the mouse brings them back, and no ember dot stands`, back && dots === 0, { back, dots });

        await ev(`document.querySelector('[data-reorg-rail] [data-category="settings"]')?.click(); true`);
        await app.waitFor(`!!document.querySelector('.wz-cascade-panel[data-category="settings"] [data-fade-menus]')`, { label: 'the switch', timeout: 8000 }).catch(() => {});
        await app.mouseMove(2500, 1200);
        await sleep(1200);
        const sw = await ev(`(() => { const s = document.querySelector('[data-fade-menus]'); const b = s ? s.getBoundingClientRect() : null; return s ? { on: s.getAttribute('aria-checked'), text: (s.textContent || '').trim(), x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width) } : null; })()`);
        await shot(`bars-settings-${tag}.png`);
        ok(`[${tag}] Settings holds the switch, on`, !!sw && sw.on === 'true' && /Fade the menus/.test(sw.text), sw);
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 24;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nTRUST-FRAMES-BARS-2560-DEC18 VERIFY: PASS (${count} checks)` : `\nTRUST-FRAMES-BARS-2560-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
