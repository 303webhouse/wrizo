// a measure, never joined (Fable, Dec 27, 5:14 am): from the door to her first letter on a laptop four times slower, what takes the time
process.env.WS_REORG = '1'; process.env.WS_ARBOR2 = 'default'; process.env.WS_MACHINA2 = 'default'; process.env.WS_FLUX3 = 'default'; process.env.WS_PLACE = '1'; process.env.WS_RAIL_GROWS = '1';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const vite = (args) => { const r = spawnSync('pnpm', ['exec', 'vite', 'build', ...args], { cwd: APP, encoding: 'utf8' }); if (r.status !== 0) { console.log(String(r.stdout).slice(-2000), String(r.stderr).slice(-2000)); process.exit(1); } };
vite(['--outDir', 'dist-web', '--emptyOutDir', '--sourcemap']); vite(['--config', 'vite.mobile.config.ts']);
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// the sourcemap read by hand (no new dependency): where a minified place came from
const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const maps = new Map();
const mapOf = (url) => {
  const f = url.split('/').pop().split('?')[0];
  if (maps.has(f)) return maps.get(f);
  const p = path.join(APP, 'dist-web', 'assets', f + '.map'); let out = null;
  if (fs.existsSync(p)) {
    const m = JSON.parse(fs.readFileSync(p, 'utf8')); let src = 0, ol = 0, oc = 0, nm = 0;
    const lines = m.mappings.split(';').map((seg) => { let col = 0; const marks = []; for (const s of seg.split(',')) { if (!s) continue; const v = []; let n = 0, shift = 0; for (const ch of s) { const d = B.indexOf(ch); n += (d & 31) << shift; if (d & 32) { shift += 5; continue; } v.push(n & 1 ? -(n >>> 1) : n >>> 1); n = 0; shift = 0; } col += v[0]; if (v.length > 1) { src += v[1]; ol += v[2]; oc += v[3]; } if (v.length > 4) nm += v[4]; marks.push([col, v.length > 1 ? src : -1, ol, v.length > 4 ? nm : -1]); } return marks; });
    out = { m, lines };
  }
  maps.set(f, out); return out;
};
const named = (cf) => {
  if (!cf.url) return cf.functionName || '(native)';
  const x = mapOf(cf.url); const file = cf.url.split('/').pop();
  if (!x) return `${cf.functionName || '(anon)'} @ ${file}`;
  const marks = x.lines[cf.lineNumber] || []; let hit = null; for (const k of marks) { if (k[0] <= cf.columnNumber) hit = k; else break; }
  if (!hit || hit[1] < 0) return `${cf.functionName || '(anon)'} @ ${file}`;
  const src = x.m.sources[hit[1]].replace(/^(\.\.\/)+/, '').replace(/^.*node_modules\/\.pnpm\/[^/]+\/node_modules\//, '').replace(/^.*apps\/desktop\//, '');
  return `${(hit[3] >= 0 ? x.m.names[hit[3]] : cf.functionName) || '(anon)'} ${src}:${hit[2] + 1}`;
};

const STAMPS = `(() => { const t = (window.__t = {}); const on = (k) => { if (t[k] === undefined) t[k] = Math.round(performance.now()); };
  const look = () => { if (document.querySelector('button.wz-arrival-write:not([disabled])')) on('door'); if (t.press !== undefined && document.querySelector('.forward-only-editor')) on('editor'); if (t.press !== undefined && document.activeElement && document.activeElement.closest && document.activeElement.closest('.forward-only-editor')) on('caret');
    if (t.key !== undefined && (document.querySelector('.forward-only-editor')?.textContent || '').includes('q') && t.letter === undefined) { t.letter = -1; requestAnimationFrame(() => requestAnimationFrame(() => { t.letter = Math.round(performance.now()); })); } };
  new MutationObserver(look).observe(document, { subtree: true, childList: true, characterData: true, attributes: true }); document.addEventListener('focusin', look, true);
  addEventListener('click', (e) => { if (e.target.closest?.('.wz-arrival-write')) on('press'); }, true); addEventListener('keydown', () => { if (t.press !== undefined) on('key'); }, true);
  const poll = () => { look(); if (t.letter === undefined || t.letter < 0) requestAnimationFrame(poll); }; requestAnimationFrame(poll);
  addEventListener('DOMContentLoaded', () => on('dom')); window.__long = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch {} })();`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: STAMPS });
  for (const run of ['first visit, nothing kept', 'the next morning, a Page or two kept']) {
    await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
    await app.goto('/'); await sleep(1500);
    if (run.startsWith('first')) await app.evalJs('localStorage.clear(); sessionStorage.clear(); null');
    else await app.evalJs(`(() => { window.wrizoCreateJournalPage({ text: 'Yesterday the tide was late. '.repeat(120) }); window.wrizoFlushNow(); return true; })()`);
    await app.cdp('Network.enable'); await app.cdp('Network.clearBrowserCache');
    await app.cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
    const events = []; const off = app.tap((m, p) => { if (m === 'Tracing.dataCollected') events.push(...p.value); });
    await app.cdp('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.stack', transferMode: 'ReportEvents' });
    await app.evalJs('window.__old = 1; null'); await app.cdp('Page.reload', { ignoreCache: true });
    await app.waitFor('!window.__old && window.__t && window.__t.door !== undefined', { label: 'the door', timeout: 90000 });
    await app.evalJs("document.querySelector('button.wz-arrival-write:not([disabled])').click(); null");
    await app.waitFor('window.__t.caret !== undefined || window.__t.editor !== undefined', { label: 'her Page', timeout: 90000 }); await sleep(1500);
    // on a first visit she is asked where she will write, and the chooser holds the keyboard: she takes the first tile (a person would read first; that reading is hers, not the app's)
    if (await app.evalJs("[...document.querySelectorAll('button')].some((b) => /Start in Arbor/.test(b.textContent))")) { await app.evalJs("window.__t.chooser = Math.round(performance.now()); [...document.querySelectorAll('button')].find((b) => /Start in Arbor/.test(b.textContent)).click(); window.__t.chose = Math.round(performance.now()); null"); await sleep(300); await app.evalJs("window.__t.ready = Math.round(performance.now()); document.querySelector('.forward-only-editor')?.focus(); null"); }
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'q', text: 'q' }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'q' });
    await app.waitFor('window.__t.letter > 0', { label: 'the letter', timeout: 30000 });
    const t = await app.evalJs('window.__t'), long = await app.evalJs('window.__long');
    const done = app.waitEvent('Tracing.tracingComplete', 90000); await app.cdp('Tracing.end'); await done; off();
    console.log(`RUN ${run}`);
    console.log(`TIMES ${JSON.stringify(t)}  (ms from the load's start)`);
    // every layout and style pass of the load, to her first letter: how long, and which of our lines asked for it early (a pass with a stack was forced by script)
    const spans = []; const open = new Map();
    for (const e of events.filter((e) => e.name === 'Layout' || e.name === 'UpdateLayoutTree').sort((a, b) => a.ts - b.ts)) {
      const id = `${e.pid} ${e.tid} ${e.name}`;
      if (e.ph === 'X') spans.push({ name: e.name, ms: (e.dur || 0) / 1000, stack: e.args?.beginData?.stackTrace });
      else if (e.ph === 'B') open.set(id, e);
      else if (e.ph === 'E' && open.has(id)) { const b = open.get(id); spans.push({ name: e.name, ms: (e.ts - b.ts) / 1000, stack: b.args?.beginData?.stackTrace }); open.delete(id); }
    }
    const sum = (l) => Math.round(l.reduce((x, y) => x + y.ms, 0));
    for (const name of ['Layout', 'UpdateLayoutTree']) { const all = spans.filter((x) => x.name === name), forced = all.filter((x) => x.stack?.length); console.log(`${name.toUpperCase()} ${all.length} passes ${sum(all)} ms; forced by script ${forced.length} passes ${sum(forced)} ms`); }
    const who = new Map();
    for (const x of spans.filter((x) => x.stack?.length)) {
      const chain = x.stack.filter((f) => f.url).map((f) => named({ functionName: f.functionName, url: f.url, lineNumber: f.lineNumber - 1, columnNumber: f.columnNumber - 1 })).filter((w) => !/react-dom/.test(w)).slice(0, 3).join(' < ') || '(no line of ours)';
      const w = who.get(chain) || { ms: 0, n: 0 }; w.ms += x.ms; w.n += 1; who.set(chain, w);
    }
    console.log(`WHO ${[...who].sort((a, b) => b[1].ms - a[1].ms).slice(0, 12).map(([c, w]) => `${Math.round(w.ms)} ms x${w.n} ${c}`).join(' || ')}`);
    }
  }
  return [];
});
console.log('DOOR-LAYOUTS VERIFY: PASS - a measure');
process.exit(0);
