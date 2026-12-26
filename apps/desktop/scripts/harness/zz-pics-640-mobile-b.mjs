// MOBILE-B's pictures of the desk at 960 and 820, one set a look, for Nick (Fable, Dec 26). NOT a check to join. P640_OUT names the folder.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = process.env.P640_OUT || path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'mobile-b-pics');
mkdirSync(OUT, { recursive: true });
const LINES = [
  "The keeper's log",
  'Night one. Forty ships went out past the light and forty came home, and I wrote the number down.',
  'Night nine. Forty ships, thirty-nine counted back, and the fog did not lift till morning.',
  'I went down to the slip with the lamp and counted them again by their names, one after another, the way my father taught me before his eyes failed him.',
  'The Marigold was not there. Nobody on the quay would say her name, and the harbour master shut his book without looking at me.',
  'At noon her brother came to the door and asked whether I was sure, and I told him that I had counted twice, as I always do, and that the second count never differs.',
];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel) => { const at = await ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => { const r = x.getBoundingClientRect(); return r.width > 2 && getComputedStyle(x).visibility !== 'hidden'; }); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); if (!at) return false; await app.mouseMove(at[0], at[1]); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1, buttons: type === 'mousePressed' ? 1 : 0 }); await sleep(1100); return true; };
  const shot = async (name) => { await app.mouseMove(2, 2); await sleep(500); writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  await app.emulateDpr(1, 1366, 800);
  await app.goto('/');
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 's1', text: ${JSON.stringify(LINES.join('\n'))}, createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
    // the top row at the narrowest, in this look: every control inside the window, and the Page's name there
    await app.emulateDpr(1, 683, 700);
    await ev("location.hash = '#/'; null"); await sleep(600); await ev("location.hash = '#/page/s1'; null"); await sleep(2200);
    console.log(`TOP ${theme} 683 ` + JSON.stringify(await ev(`(() => { const c = [...document.querySelectorAll('.reorg-top .desk-mode-tab, .reorg-top-right button, .reorg-top-notes, .reorg-top-search')].filter((e) => e.getBoundingClientRect().width > 1); const n = document.querySelector('.reorg-top-names [data-top-name="doc"], .reorg-top-names [data-top-name="part"]'); return { controls: c.length, out: c.filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5 || e.getBoundingClientRect().left < -0.5).map((e) => String(e.getAttribute('class')).slice(0, 30) + ' ' + Math.round(e.getBoundingClientRect().right)), name: n ? Math.round(n.getBoundingClientRect().width) : 0 }; })()`)));
    await shot(`${theme}-683-0-top`);
    for (const [w, h] of [[960, 1200], [820, 1180]]) {
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'; null"); await sleep(600);
      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
      await sleep(2200);
      await shot(`${theme}-${w}-1-page`);
      if (await press('.wz-sliver-grip')) { await shot(`${theme}-${w}-2-left`); await press('.wz-sliver-grip'); }
      if (await press('.wz-tutor-grip')) { await shot(`${theme}-${w}-3-right`); await press('.wz-tutor-grip'); }
    }
  }
  return [];
});
console.log('\nPICS-640-MOBILE-B VERIFY: PASS (pictures, read by a person)');
process.exit(0);
