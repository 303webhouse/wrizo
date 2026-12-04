// Probe (never merged): with the split open, can she open the Front menu with a real pointer? 1366, 1920, 2560; each theme; a Page beside, and a Board beside. Says what lies over the grip.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const LINES = Array.from({ length: 12 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'split-grip');
fs.mkdirSync(FRAMES, { recursive: true });
const SIZES = [[1366, 768], [1920, 1080], [2560, 1440]];
const READ = `(() => { const g = document.querySelector('.wz-sliver-grip'); const bx = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
  const name = (e) => e ? (e.tagName + '.' + String(e.getAttribute('class') || '').trim().split(/\\s+/).slice(0, 2).join('.')) : null;
  let hits = [], reached = 0, total = 0;
  if (g) { const r = g.getBoundingClientRect(); for (const fx of [0.15, 0.5, 0.85]) for (const fy of [0.15, 0.5, 0.85]) { const x = r.left + r.width * fx, y = r.top + r.height * fy; const h = document.elementFromPoint(x, y); total += 1; if (h && (h === g || g.contains(h))) reached += 1; else hits.push(name(h)); } }
  const s = g && getComputedStyle(g);
  return { grip: bx(g), shown: g ? { display: s.display, visibility: s.visibility, opacity: s.opacity, pe: s.pointerEvents, z: s.zIndex } : null, reached: reached + '/' + total, over: [...new Set(hits)],
    page: bx(document.querySelector('.mode-page')), asset: bx(document.querySelector('.wz-split-asset')), sliver: bx(document.querySelector('.wz-sliver')), open: document.querySelector('.wz-sliver')?.getAttribute('data-open') ?? null, vw: innerWidth }; })()`;
let n = 0; const lines = [];
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'sg-1', text: ${J(['Chapter One', ...LINES].join('\n'))}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'sg-n', text: 'Research notes', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'sg-b', text: 'Plot board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.08, y: 0.08, w: 0.2, h: 0.12, z: 0, text: 'The flood' }] });
    W.wrizoFlushNow(); return true; })()`);
  for (const theme of ['plateau', 'flux', 'machina']) {
    for (const [w, h] of SIZES) {
      for (const beside of ['sg-n', 'sg-b']) {
        await app.emulateDpr(1, w, h);
        await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-sg-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/sg-1'); true`);
        await app.reload();
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: theme, timeout: 25000 });
        await sleep(1500);
        const worn = await ev("document.documentElement.getAttribute('data-theme')");
        await app.mouseMove(2, h / 2);
        const before = await ev(READ);
        await ev(`window.wrizoSplit && window.wrizoSplit.open('sg-1', { entryId: '${beside}' }); null`);
        await sleep(1800);
        const split = await ev(READ);
        let pressed = false, after = null;
        if (split.grip) {
          const x = (split.grip[0] + split.grip[2]) / 2, y = (split.grip[1] + split.grip[3]) / 2;
          await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' });
          await sleep(300);
          for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, pointerType: 'mouse' });
          await sleep(1400);
          pressed = true;
          after = await ev(READ);
        }
        const id = `${theme}-${w}-${beside === 'sg-n' ? 'page' : 'board'}`;
        fs.writeFileSync(path.join(FRAMES, `${id}.png`), Buffer.from(await app.screenshot(), 'base64'));
        console.log(`SPLITGRIP ${id} ${J({ worn, closedFirst: before.open, asset: split.asset, open: split.open, grip: split.grip, reached: split.reached, over: split.over, shown: split.shown, page: split.page, pressed, openAfter: after && after.open })}`);
        n += 1;
        await ev("window.wrizoSplit && window.wrizoSplit.close(); null");
        await sleep(500);
      }
    }
  }
});
console.log(`\nSPLIT-GRIP-PROBE VERIFY: PASS (${n} checks) - a probe: it ran to its end`);
process.exit(n ? 0 : 1);
