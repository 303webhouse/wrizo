// MOBILE-B's walk of the desk from 640 px (Fable, Dec 26, 12:12 am). NOT a check to join: pictures and a log for a person to read.
// FRAMES and the log: $RUNNER_TEMP/suite/mobile-b-640/ (W640_OUT elsewhere). W640_LOOKS and W640_WIDTHS narrow it.
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = process.env.W640_OUT || path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'mobile-b-640');
mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, `walk-${(process.env.W640_LOOKS || 'machina').slice(0, 4)}.txt`);
const log = (s) => { console.log(s); appendFileSync(LOG, s + '\n'); };
const LOOKS = (process.env.W640_LOOKS || 'machina,plateau').split(',');
const WIDTHS = process.env.W640_WIDTHS ? process.env.W640_WIDTHS.split(',').map((x) => x.split('x').map(Number)) : [[1000, 700], [960, 1040], [820, 900], [683, 700]];

const PROBE = `(() => {
  const R = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 && getComputedStyle(e).visibility !== 'hidden' ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null; };
  const words = document.querySelector('.forward-only-editor, .script-sheet, .wz-script-lines, .desk-frame-scroll-cap > .mode-pagecol');
  let seen = 0, covered = 0, off = 0, by = '';
  if (words) { const walk = document.createTreeWalker(words, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) { if (b.width < 8 || b.top < 0 || b.bottom > innerHeight) continue; for (const x of [b.left + 3, b.left + b.width / 2, b.right - 3]) { seen += 1; if (x < 0 || x > innerWidth) { off += 1; continue; } const h = document.elementFromPoint(x, b.top + b.height / 2); if (!h || !(words === h || words.contains(h))) { covered += 1; by = by || String(h && (h.getAttribute('class') || h.tagName)).slice(0, 50); } } } } }
  const k = document.querySelector('.desk-frame-stage');
  return { desk: !!document.querySelector('.desk-frame'), rail: R('.desk-frame-strip'), page: R('.mode-page') || R('.script-sheet') || R('.board-canvas-wrap'), k: k && k.style.getPropertyValue('--wz-k'), shift: k && k.style.getPropertyValue('--wz-page-shift'), yield: k && k.getAttribute('data-yield'),
    front: R('.wz-sliver[data-open="true"] .wz-sliver-panel'), back: R('.wz-tutor-panel[data-open="true"]'), lg: R('.wz-sliver-grip'), rg: R('.wz-tutor-grip'), top: R('.sprint-nav'), row: [...(document.querySelector('.reorg-top')?.querySelectorAll(':scope > *, :scope > .reorg-top-names > *, :scope > .reorg-top-right button') || [])].map((e) => { const r = e.getBoundingClientRect(); return String(e.getAttribute('data-top-name') || e.getAttribute('data-stage') || e.getAttribute('class') || e.tagName).split(' ')[0].slice(0, 22) + ' ' + Math.round(r.left) + '-' + Math.round(r.right); }), over: k && k.getAttribute('data-over'), pop: R('.wz-cascade-panel:not([data-visible="false"])'), words: [seen, covered, off, by], sideways: document.documentElement.scrollWidth - innerWidth };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const tap = async (x, y) => { await app.mouseMove(x, y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, buttons: type === 'mousePressed' ? 1 : 0 }); await sleep(900); };
  const press = async (sel, nth = 0) => { const at = await ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 2 && getComputedStyle(x).visibility !== 'hidden'; })[${nth}]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 120), r.top + r.height / 2]; })()`); if (!at) { log(`   ? nothing for ${sel}`); return false; } await tap(at[0], at[1]); return true; };
  const esc = async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' }); await sleep(700); };
  let n = 0;
  const look = async (label) => { const p = await ev(PROBE); const file = `${String(++n).padStart(3, '0')}-${label}.png`; writeFileSync(path.join(OUT, file), Buffer.from(await app.screenshot(), 'base64')); log(`[${file}] ${JSON.stringify(p)}`); return p; };

  await app.emulateDpr(1, 1366, 800);
  await app.goto('/');
  for (const theme of LOOKS) {
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => {
      const now = new Date().toISOString();
      const line = 'I went down to the slip with the lamp and counted them again by their names, one after another, the way my father taught me before his eyes failed him.';
      window.wrizoCreateJournalPage({ id: 's1', text: ['The log of the keeper', line, line, line, line, line].join('\\n'), createdAt: now, origin: 'loose', source: 'page', pageType: 'manuscript' });
      const el = (id, t, text) => ({ id, t, text });
      window.wrizoCreateJournalPage({ id: 'sc1', text: 'INT. LAMP ROOM - NIGHT', script: { v: 1, scenes: [{ id: 's1', heading: el('s1', 'scene', 'INT. LAMP ROOM - NIGHT'), body: [el('a1', 'action', 'The keeper counts the lights coming in past the point, one by one, and writes each name down as it passes the light.'), el('c1', 'character', 'KEEPER'), el('d1', 'dialogue', 'Forty out. Forty home, and I wrote the number down.')] }] }, createdAt: now, origin: 'loose', source: 'page', pageType: 'script' });
      window.wrizoCreateJournalPage({ id: 'b1', text: 'The night the Marigold did not come', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.05, y: 0.05, w: 0.25, h: 0.08, z: 1, text: 'Her brother' }, { id: 'c2', kind: 'text', x: 0.4, y: 0.2, w: 0.25, h: 0.08, z: 2, text: 'The harbour master' }], createdAt: now, origin: 'loose', source: 'page' });
      localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
    for (const [w, h] of WIDTHS) {
      const tag = `${theme}-${w}`;
      await app.emulateDpr(1, w, h);
      log(`\n== ${tag}`);
      for (const [name, hash, ready] of [['page', '#/page/s1', '.forward-only-editor'], ['script', '#/page/sc1', '.script-sheet'], ['board', '#/page/b1', '.board-canvas']]) {
        try {
          await ev("location.hash = '#/'; null"); await sleep(500);
          await ev(`location.hash = '${hash}'; null`);
          await soft(`!!document.querySelector('${ready}') && !document.querySelector('.wz-splash')`, 20000);
          await sleep(1800);
          await look(`${tag}-${name}`);
          if (await press('.wz-sliver-grip')) { await look(`${tag}-${name}-left`); await press('.wz-sliver-grip'); }
          if (await press('.wz-tutor-grip')) { await look(`${tag}-${name}-right`); await press('.wz-tutor-grip'); }
        } catch (e) { log('   !! ' + String(e?.message || e).slice(0, 300)); }
      }
      try {
        await ev("location.hash = '#/'; null"); await sleep(500);
        await ev("location.hash = '#/page/s1'; null"); await sleep(1800);
        const rail = await ev(`[...document.querySelectorAll('.desk-frame-strip button, .desk-frame-strip a')].map((e) => (e.getAttribute('aria-label') || e.innerText || e.getAttribute('title') || '').trim().replace(/\\s+/g, ' '))`);
        log(`   rail: ${JSON.stringify(rail)}`);
        for (const i of [1, 4, 7, 8]) {
          await ev("location.hash = '#/page/s1'; null"); await sleep(900);
          if (!(await press('.desk-frame-strip button, .desk-frame-strip a', i))) continue;
          await look(`${tag}-rail-${i}-${String(rail[i]).replace(/[^A-Za-z]+/g, '').slice(0, 12)}`);
          await esc(); await esc();
        }
        await ev("location.hash = '#/page/s1'; null"); await sleep(900);
        if (await press('[data-top-export], button[aria-label^="Export"]')) { await look(`${tag}-export`); await esc(); }
        await ev("location.hash = '#/page/s1'; null"); await sleep(900);
        if (await press('[data-top-search]')) { await look(`${tag}-find`); await esc(); }
        // Free Write and Workshop (the first and fourth of the modes), a Board's two sides, and New
        for (const [i, name] of [[0, 'freewrite'], [3, 'workshop']]) {
          await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/s1'; null"); await sleep(1500);
          if (await press('.desk-mode-tab', i)) { await sleep(600); await look(`${tag}-${name}`); await press('.desk-mode-tab', 1); }
        }
        await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/b1'; null"); await sleep(1500);
        for (const [sel, name] of [['.wz-pgedge--right button', 'board-right'], ['[data-board-edge="preset"]', 'board-presets'], ['.wz-sliver-grip', 'board-left']]) {
          if (await press(sel)) { await look(`${tag}-${name}`); await esc(); await esc(); }
        }
        await ev("location.hash = '#/page/s1'; null"); await sleep(1200);
        if (await press('.desk-frame-strip button, .desk-frame-strip a', 1)) {
          const at = await ev("(() => { const e = [...document.querySelectorAll('.wz-cascade-panel button')].find((x) => /New/.test(x.textContent || '')); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()");
          if (at) { await tap(at[0], at[1]); await look(`${tag}-new`); await esc(); await esc(); }
        }
      } catch (e) { log('   !! ' + String(e?.message || e).slice(0, 300)); }
    }
  }
  return [];
});
log('\nWALK-640-MOBILE-B VERIFY: PASS (a walk, read by a person)');
process.exit(0);
