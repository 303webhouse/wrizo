// L120's TYPING TABLE (Fable, Dec 25, 12:34 pm): four passes beside L119, in Arbor and in Nomad; Free Write, Draft and Revise at 5,000, 20,000 and 50,000 words. A MEASUREMENT: it never fails.
// Real keys at the end of the Page; key-to-frame (rAF + a task) median and p95 for letters, Space and Enter. One "loop" line per pass says how fast that machine is.
import { withHarness } from '../../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ') + '.'); i++; } return out.join('\n'); };
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null);
const AFTER = "new Promise((res) => requestAnimationFrame(() => setTimeout(() => res(performance.now() - window.__tt), 0)))";
const MODES = [['freewrite', 'journal'], ['draft', 'drafting'], ['revise', 'revise']];
const SIZES = [5000, 20000, 50000];

export async function run(theme) {
  try {
    await withHarness(async (app) => {
      const ev = (js) => app.evalJs(js);
      const splashGone = () => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 15000, label: 'splash gone' }).catch(() => {});
      const key = (k, code, vk, modifiers, command) => app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers, commands: [command] })
        .then(() => app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }));
      await app.emulateDpr(1, 1920, 1080);
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
      await app.reload();
      await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 15000 });
      await splashGone();
      const loop = await ev("(() => { const t = performance.now(); let s = 0; for (let i = 0; i < 1e8; i += 1) s += i % 7; return Math.round(performance.now() - t) + (s < 0 ? 1 : 0); })()");
      console.log(`LOOP ${theme}: ${loop} ms`);
      for (const n of SIZES) for (const [name, mode] of MODES) {
        const id = `tt-${name}-${n}`;
        await ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: pageOf(n), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow && window.wrizoFlushNow()`);
        await sleep(500);
        await ev(`localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} localStorage.setItem('wrizo-mode-page-${id}','${mode}'); history.replaceState(null,'','/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}')`);
        await app.reload();
        await app.waitFor("!!document.querySelector('.forward-only-editor')", { timeout: 40000, label: `the page ${id}` }).catch(() => {});
        await splashGone();
        await app.mouseMove(8, 8);
        await sleep(6000);
        const up = await ev(`(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return null; ed.focus({ preventScroll: true }); if (!window.__ttOn) { window.__ttOn = 1; document.addEventListener('keydown', () => { window.__tt = performance.now(); }, true); } return { theme: document.documentElement.getAttribute('data-theme'), mode: localStorage.getItem('wrizo-mode-page-${id}'), focus: document.activeElement === ed || ed.contains(document.activeElement) }; })()`);
        if (!up || up.theme !== theme || !up.focus) { console.log(`TABLE ${theme} ${name} ${n}w: NOT MEASURED ${JSON.stringify(up)}`); continue; }
        await key('End', 'End', 35, 2, 'moveToEndOfDocument');
        await sleep(1500);
        const kinds = { letter: [], space: [], enter: [] };
        for (let round = 0; round < 3; round += 1) { await app.typeKeys('a'); await ev(AFTER); await sleep(60); }
        for (let round = 0; round < 14; round += 1) {
          for (const [kind, ch] of [['letter', 'a'], ['letter', 'b'], ['space', ' '], ['letter', 'c'], ['enter', '\n']]) {
            await app.typeKeys(ch);
            kinds[kind].push(await ev(AFTER));
            await sleep(60);
          }
        }
        console.log(`TABLE ${theme} ${name} ${n}w: ` + Object.entries(kinds).map(([k, v]) => `${k} ${f1(q(v, 0.5))} (p95 ${f1(q(v, 0.95))})`).join(' | '));
      }
    });
  } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); }
  console.log('\nTYPING-TABLE VERIFY: PASS (a measurement: it never fails)');
}
