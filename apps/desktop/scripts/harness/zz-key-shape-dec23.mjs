// PROBE ONLY (never named): which SHAPE of a long contenteditable a key pays for, and what the caret costs after it. Synthetic pages beside the app, 50,000 words (and 20,000 for scale). ms a key, from a trace.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AFTER = "new Promise((res) => requestAnimationFrame(() => setTimeout(() => res(0), 0)))";
// builds the test surface in the page; shape: 'ib' (rows inline-block with '\n' between, as Draft), 'block' (block rows, '\n' inside each), 'one' (one text node), fw: Free Write-like (one run span + a word span) or fwb (run split in block paragraphs)
const BUILD = `(shape, words) => {
  document.getElementById('kp-root')?.remove();
  const VOCAB = ['the','writer','kept','going','past','midnight','and','a','quiet','river','ran','under','window','of','room','where','she','had','left','her','coat'];
  const lines = []; let w = 0, i = 7; while (w < words) { const len = 12 + (i % 20); const l = []; for (let k = 0; k < len && w < words; k++) { l.push(VOCAB[(i*7+k*3) % VOCAB.length]); w++; } lines.push(l.join(' ') + '.'); i++; }
  const root = document.createElement('div'); root.id = 'kp-root'; root.style.cssText = 'position:fixed;inset:0;overflow:auto;background:#fff;color:#111;z-index:99999';
  const ed = document.createElement('div'); ed.id = 'kp-ed'; ed.contentEditable = 'true'; ed.spellcheck = false; ed.style.cssText = 'width:700px;margin:40px auto;font:18px/1.6 serif;white-space:pre-wrap;outline:none';
  if (shape === 'ib') lines.forEach((l, n) => { const r = document.createElement('div'); r.style.cssText = 'display:inline-block;width:100%;vertical-align:top;contain:layout style'; r.textContent = l; ed.append(r); if (n < lines.length - 1) ed.append('\\n'); });
  else if (shape === 'block') lines.forEach((l, n) => { const r = document.createElement('div'); r.style.cssText = 'contain:layout style'; r.textContent = l + (n < lines.length - 1 ? '\\n' : ''); ed.append(r); });
  else if (shape === 'one') ed.textContent = lines.join('\\n');
  else if (shape.startsWith('ibc')) { const size = +shape.slice(3); let chunk = null; lines.forEach((l, n) => { if (n % size === 0) { if (chunk) ed.append('\\n'); chunk = document.createElement('div'); chunk.style.cssText = 'display:inline-block;width:100%;vertical-align:top;contain:layout style'; ed.append(chunk); } else chunk.append('\\n'); const r = document.createElement('div'); r.style.cssText = 'display:inline-block;width:100%;vertical-align:top;contain:layout style'; r.textContent = l; chunk.append(r); }); }
  else if (shape === 'fw') { const run = document.createElement('span'); run.textContent = lines.join('\\n') + ' '; const word = document.createElement('span'); word.className = 'w'; ed.append(run, word); }
  else if (shape === 'fwb') { lines.forEach((l) => { const r = document.createElement('div'); r.style.cssText = 'contain:layout style'; const run = document.createElement('span'); run.textContent = l + '\\n'; r.append(run); ed.append(r); }); const word = document.createElement('span'); word.className = 'w'; ed.lastElementChild.append(word); }
  root.append(ed); document.body.append(root); return lines.length;
}`;
// Free Write's way: the browser's insert is cancelled, the word span written from a string, the caret put back
const FW = `(mode) => { const ed = document.getElementById('kp-ed'); let typed = '';
  ed.addEventListener('beforeinput', (e) => { e.preventDefault(); typed += e.data || ''; const word = ed.querySelector('.w'); word.innerHTML = typed;
    const s = getSelection();
    if (mode === 'range') { const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); s.removeAllRanges(); s.addRange(r); }
    else if (mode === 'text') { const t = word.lastChild; s.collapse(t, t.length); } });
  return true; }`;
const out = [];
try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await app.waitFor("!!document.body", { label: 'page', timeout: 15000 });
  await sleep(2000);
  const run = async (words, name, shape, fwMode, where) => {
    await ev(`(${BUILD})(${JSON.stringify(shape)}, ${words})`);
    await sleep(800);
    await ev(`(() => { const ed = document.getElementById('kp-ed'); ed.focus({ preventScroll: true }); const s = getSelection();
      if (${JSON.stringify(where)} === 'middle') { const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const ns = []; let t; while ((t = w.nextNode())) if (t.nodeValue.length > 20) ns.push(t); const m = ns[Math.floor(ns.length / 2)]; const at = m.nodeValue.length > 2000 ? Math.floor(m.nodeValue.length / 2) : m.nodeValue.replace(/\\n$/, '').length; s.collapse(m, at); m.parentElement.scrollIntoView({ block: 'center' }); }
      else { const w = ed.querySelector('.w'); if (w) { s.collapse(w, 0); } else { s.selectAllChildren(ed); s.collapseToEnd(); } document.getElementById('kp-root').scrollTop = 1e9; }
      return true; })()`);
    if (fwMode) await ev(`(${FW})(${JSON.stringify(fwMode)})`);
    await sleep(500);
    for (let i = 0; i < 6; i += 1) { await app.typeKeys('abc d'[i % 5]); await ev(AFTER); }
    const events = []; let done; const complete = new Promise((res) => { done = res; });
    app.tap((method, p) => { if (method === 'Tracing.dataCollected') events.push(...p.value); if (method === 'Tracing.tracingComplete') done(); });
    await app.cdp('Tracing.start', { traceConfig: { includedCategories: ['devtools.timeline'] }, transferMode: 'ReportEvents' });
    const KEYS = 20;
    for (let i = 0; i < KEYS; i += 1) { await app.typeKeys('abc d'[i % 5]); await ev(AFTER); }
    await app.cdp('Tracing.end'); await complete;
    const key = events.find((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown');
    const mine = events.filter((e) => key && e.pid === key.pid && e.tid === key.tid);
    const sum = new Map(); const open = new Map();
    for (const e of mine) { let d = 0; if (e.ph === 'X') d = e.dur || 0; else if (e.ph === 'B') { open.set(e.name, e.ts); continue; } else if (e.ph === 'E' && open.has(e.name)) { d = e.ts - open.get(e.name); open.delete(e.name); } else continue; sum.set(e.name, (sum.get(e.name) || 0) + d); }
    const get = (n) => Math.round((sum.get(n) || 0) / KEYS / 100) / 10;
    const text = await ev("(() => { const ed = document.getElementById('kp-ed'); return { inner: ed.innerText.length, content: ed.textContent.length, blanks: (ed.innerText.match(/\\n\\n/g) || []).length }; })()");
    const rec = { words, name, text, task: get('RunTask'), dispatch: get('EventDispatch'), js: get('FunctionCall'), layout: get('Layout'), prepaint: get('PrePaint'), paint: get('Paint'), commit: get('Commit') };
    out.push(rec); console.log('SHAPE ' + JSON.stringify(rec));
  };
  for (const words of [20000, 50000]) {
    await run(words, 'native, inline-block rows (Draft today), middle', 'ib', null, 'middle');
    await run(words, 'native, block rows with their newline, middle', 'block', null, 'middle');
    await run(words, 'native, inline-block rows in chunks of 50, middle', 'ibc50', null, 'middle');
    await run(words, 'native, inline-block rows in chunks of 150, middle', 'ibc150', null, 'middle');
    await run(words, 'native, one text node, middle', 'one', null, 'middle');
  }
}); } catch (e) { console.log('ERROR', e && e.stack || e); }
const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'key-shape');
fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'shape.json'), JSON.stringify(out, null, 1));
console.log(out.length === 10 ? 'KEY-SHAPE VERIFY: PASS (a measurement)' : 'KEY-SHAPE VERIFY: FAIL ' + out.length);
process.exit(out.length === 10 ? 0 : 1);
