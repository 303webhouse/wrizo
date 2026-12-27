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
    await app.cdp('Profiler.enable'); await app.cdp('Profiler.setSamplingInterval', { interval: 250 }); await app.cdp('Profiler.start');
    await app.evalJs('window.__old = 1; null'); await app.cdp('Page.reload', { ignoreCache: true });
    await app.waitFor('!window.__old && window.__t && window.__t.door !== undefined', { label: 'the door', timeout: 90000 });
    await app.evalJs("document.querySelector('button.wz-arrival-write:not([disabled])').click(); null");
    await app.waitFor('window.__t.caret !== undefined || window.__t.editor !== undefined', { label: 'her Page', timeout: 90000 }); await sleep(1500);
    // on a first visit she is asked where she will write, and the chooser holds the keyboard: she takes the first tile (a person would read first; that reading is hers, not the app's)
    if (await app.evalJs("[...document.querySelectorAll('button')].some((b) => /Start in Arbor/.test(b.textContent))")) { await app.evalJs("window.__t.chooser = Math.round(performance.now()); [...document.querySelectorAll('button')].find((b) => /Start in Arbor/.test(b.textContent)).click(); window.__t.chose = Math.round(performance.now()); null"); await sleep(300); await app.evalJs("window.__t.ready = Math.round(performance.now()); document.querySelector('.forward-only-editor')?.focus(); null"); }
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'q', text: 'q' }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'q' });
    await app.waitFor('window.__t.letter > 0', { label: 'the letter', timeout: 30000 });
    const t = await app.evalJs('window.__t'), long = await app.evalJs('window.__long');
    const { profile } = await app.cdp('Profiler.stop');
    console.log(`RUN ${run}`);
    console.log(`TIMES ${JSON.stringify(t)}  (ms from the load's start)`);
    console.log(`LONG ${JSON.stringify(long)}`);
    // the profile: busy stretches (idle under 2 ms joins them), the five longest, and what ran most in each
    const node = new Map(profile.nodes.map((n) => [n.id, n])); let at = 0; const seg = []; let cur = null, idle = 0;
    profile.samples.forEach((id, i) => { const d = (profile.timeDeltas[i] || 0) / 1000; at += d; const n = node.get(id), idleNow = n.callFrame.functionName === '(idle)';
      if (idleNow) { idle += d; if (cur && idle > 2) { seg.push(cur); cur = null; } return; } idle = 0; if (!cur) cur = { from: at, to: at, self: new Map() }; cur.to = at; cur.self.set(id, (cur.self.get(id) || 0) + d); });
    if (cur) seg.push(cur);
    const busy = seg.reduce((a, s) => a + [...s.self.values()].reduce((x, y) => x + y, 0), 0);
    console.log(`BUSY ${Math.round(busy)} ms in ${seg.length} stretches over ${Math.round(at)} ms profiled`);
    for (const s of seg.map((s) => ({ ...s, ms: [...s.self.values()].reduce((x, y) => x + y, 0) })).sort((a, b) => b.ms - a.ms).slice(0, 5)) {
      const by = new Map(); for (const [id, ms] of s.self) { const n = named(node.get(id).callFrame); by.set(n, (by.get(n) || 0) + ms); }
      const byFile = new Map(); for (const [n, ms] of by) { const f = (n.split(' ').pop() || '').split(':')[0]; byFile.set(f, (byFile.get(f) || 0) + ms); }
      console.log(`PIECE at ${Math.round(s.from)} ms, ${Math.round(s.ms)} ms of work`);
      console.log(`  files ${[...byFile].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([f, ms]) => `${f} ${Math.round(ms)}`).join(' | ')}`);
      console.log(`  most  ${[...by].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, ms]) => `${f} ${Math.round(ms)}`).join(' | ')}`);
    }
    // who reads the layout: each reading of a box, given to the nearest function above it that is ours
    const up = new Map(); for (const n of profile.nodes) for (const k of n.children || []) up.set(k, n.id);
    const readers = new Map(); for (const s of seg) for (const [id, ms] of s.self) { const n = node.get(id); if (!/getBoundingClientRect|getClientRects|getComputedStyle|offset(Width|Height|Top|Left)|scrollWidth|clientWidth/.test(n.callFrame.functionName)) continue; let p = up.get(id), chain = []; while (p !== undefined && chain.length < 3) { const q = node.get(p); if (q.callFrame.url) { const w = named(q.callFrame); if (!/react-dom/.test(w)) chain.push(w); } p = up.get(p); } const key = chain.join(' < ') || '(no caller of ours)'; readers.set(key, (readers.get(key) || 0) + ms); }
    console.log(`READERS ${[...readers].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, ms]) => `${Math.round(ms)} ms ${f}`).join(' || ')}`);
    const all = new Map(); for (const s of seg) for (const [id, ms] of s.self) { const n = named(node.get(id).callFrame); all.set(n, (all.get(n) || 0) + ms); }
    console.log(`WHOLE ${[...all].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([f, ms]) => `${f} ${Math.round(ms)}`).join(' | ')}`);
  }
  return [];
});
console.log('DOOR-TRACE VERIFY: PASS - a measure');
process.exit(0);
