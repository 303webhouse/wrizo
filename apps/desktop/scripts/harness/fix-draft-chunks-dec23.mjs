// DRAFT'S LONG PAGES, LINES HELD IN CHUNKS (FIX; Nick's "yes, build it", Dec 23; Fable's bar, 10:04 am: the same words letter for letter, what she copies equal, an input method at both edges of a row, the
// arrows and Home and End and select all taking what they take today). THE REAL APP, signed out. The same long run of made-up edits is made twice on the same Page: once as Draft is today, and once with
// its lines held in chunks of four (the hook `window.__wzChunk`, so that almost every edit meets a chunk's edge). After every step both must read the same words and the same caret.
//
//   A1  every step of three seeds reads the same words and stands the caret at the same place, with chunks and without
//   A2  what she copies is the same, plain and with styles, at every copy
//   A3  what the browser reads back as her text (innerText) is the same
//   A4  the chunked page really is chunked, and the shadow check of the rows (window.__wzVerifyRows) finds nothing
//   A5  what is saved is what she sees
//   H   (Fable's (h), 2:19 pm) across a chunk's edge: Backspace at its first letter, Delete at its last, a cut across two chunks, a paste over the join, and an Undo of each
//   F   (Fable's (f)) no line of hers stands anywhere else: every line's box is where it was, to half a pixel, at every 200th step
//   I   (Fable's (i)) no key makes or evens a chunk: it happens at her pause, and the caret stays where it was
// Each run also prints a hash of the whole run of states, so the same file run on the tree WITHOUT the change (where the hook means nothing) says what today's Draft did, letter for letter.
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/fix-draft-chunks-dec23.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ED = '.forward-only-editor';
const SEEDS = [11, 23, 47];
const STEPS = Number(process.env.WZ_STEPS || 1700);

const rand = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const WORDS = ['the', 'harbour', 'kept', 'its', 'own', 'books', 'and', 'nobody', 'asked', 'why', 'quay', 'ledger', 'boats', 'morning', 'é', 'naïve', 'tide'];
const startText = (seed) => {
  const r = rand(seed * 7919);
  const line = () => Array.from({ length: 1 + Math.floor(r() * 22) }, () => WORDS[Math.floor(r() * WORDS.length)]).join(' ') + '.';
  const out = [];
  for (let i = 0; i < 48; i++) out.push(i % 7 === 3 ? '' : i % 11 === 5 ? `- ${line()}` : i % 13 === 6 ? `## ${line()}` : i % 9 === 4 ? `**${line()}** and ${line()}` : line());
  return out.join('\n');
};

// in the page: the words (the editor's own text, the guard taken out), the selection as offsets into them, and a DOM point for an offset
const IN_PAGE = `(() => {
  // the live editor only: the page breaks' hidden copy (store/pageMeasure.ts) wears the same classes far off the screen
  const ED = () => [...document.querySelectorAll('${ED}')].find((e) => !e.closest('.wz-letter-measure'));
  window.__wzEd = ED;
  const walk = (ed) => document.createTreeWalker(ed, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest('.md-eof-guard, .wz-seam') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  window.__wzText = () => { const w = walk(ED()); let n, s = ''; while ((n = w.nextNode())) s += n.data; return s; };
  window.__wzOffset = (node, off) => { const ed = ED(); if (!node || !ed.contains(node)) return -1; const at = document.createRange(); at.setStart(node, off); at.collapse(true); const w = walk(ed); let n, sum = 0;
    while ((n = w.nextNode())) { if (n === node) return sum + off; if (at.comparePoint(n, 0) >= 0) return sum; sum += n.data.length; } return sum; };
  // the point for offset p: in line L at column c, inside that line's own row (an empty row holds the caret itself)
  window.__wzPoint = (p) => { const ed = ED(); const text = window.__wzText(); const before = text.slice(0, p); const line = before.split('\\n').length - 1; const col = p - (before.lastIndexOf('\\n') + 1);
    const row = ed.querySelectorAll('.wz-row')[line]; if (!row) return { node: ed, off: ed.childNodes.length };
    const w = walk(row); let n, acc = 0; while ((n = w.nextNode())) { if (col <= acc + n.data.length) return { node: n, off: col - acc }; acc += n.data.length; } return { node: row, off: row.childNodes.length }; };
  window.__wzSelect = (a, b) => { const ed = ED(); ed.focus({ preventScroll: true }); const x = window.__wzPoint(a), y = window.__wzPoint(b === undefined ? a : b); getSelection().setBaseAndExtent(x.node, x.off, y.node, y.off); return true; };
  window.__wzAround = () => { const s = getSelection(); const rows = [...ED().querySelectorAll('.wz-row')]; const n = s.anchorNode; const row = n && (n.nodeType === 3 ? n.parentElement : n).closest('.wz-row'); const i = rows.indexOf(row); if (i < 0) return 'no row'; const ch = [...ED().querySelectorAll('.wz-chunk')]; const q = row.getBoundingClientRect(); return 'line ' + i + ' of ' + rows.length + ' chunk ' + ch.indexOf(row.parentNode) + ' h ' + q.height.toFixed(0) + ' near ' + rows.slice(Math.max(0, i - 4), i + 2).map((r) => r.textContent.length + (r.parentNode === row.parentNode ? '' : '*')).join(','); };
  window.__wzState = () => { const s = getSelection(); const n = s.anchorNode; const at = n ? (n.nodeType === 3 ? '#text ' + JSON.stringify(n.data.slice(0, 16)) + ' in ' + n.parentElement.className : n.className) + ':' + s.anchorOffset : ''; return { text: window.__wzText(), a: window.__wzOffset(s.anchorNode, s.anchorOffset), f: window.__wzOffset(s.focusNode, s.focusOffset), at }; };
  if (!window.__wzCopyOn) { window.__wzCopyOn = 1; const take = (e) => { window.__wzCopied = [e.clipboardData.getData('text/plain'), e.clipboardData.getData('text/html')]; }; document.addEventListener('copy', take); document.addEventListener('cut', take); }
  return true; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'draft-chunks');
  fs.mkdirSync(dir, { recursive: true });
  await app.emulateDpr(1, 1366, 768);
  let seq = 0;
  const open = async (seed, chunk) => {
    const id = `fdc-${seed}-${seq += 1}`;
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 25000 });
    await ev(`window.wrizoCreateJournalPage(${J({ id, text: startText(seed), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.__wzChunk = ${J(chunk)}; location.hash = '#/page/${id}'; null`);
    await app.waitFor(`!!document.querySelector('${ED} .wz-row') && !document.querySelector('.wz-splash')`, { label: 'the page in Draft', timeout: 30000 });
    await sleep(900);
    await ev(IN_PAGE);
    return id;
  };
  // the page's own work after a step (a frame) is let finish before anything is read or pressed: what is read must not hang on the runner's speed
  const settled = () => ev('new Promise((res) => requestAnimationFrame(() => setTimeout(() => res(window.__wzState()), 0)))');
  const key = async (k, mods = 0, vk, commands) => {
    const p = { key: k, code: k.length === 1 ? 'Key' + k.toUpperCase() : k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mods, ...(commands ? { commands } : {}) };
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
  };

  const run = async (seed, chunk) => {
    const id = await open(seed, chunk);
    const r = rand(seed);
    const int = (n) => Math.floor(r() * n);
    const word = () => WORDS[int(WORDS.length)];
    const states = [], copies = [], inner = [], lines = [], trail = [];
    // every line's box on the page, measured from the editor's own corner
    const boxes = () => ev(`(() => { const ed = window.__wzEd(); const e = ed.getBoundingClientRect(); const R = document.createRange(); const out = ['editor ' + e.width.toFixed(1) + 'x' + e.height.toFixed(1)];
      for (const row of ed.querySelectorAll('.wz-row')) { R.selectNodeContents(row); const q = row.getBoundingClientRect(); out.push((q.left - e.left).toFixed(1) + ',' + (q.top - e.top).toFixed(1) + ',' + q.width.toFixed(1) + ',' + q.height.toFixed(1) + ' | ' + [...R.getClientRects()].map((z) => (z.left - e.left).toFixed(1) + ',' + (z.top - e.top).toFixed(1) + ',' + z.width.toFixed(1)).join(' ')); }
      return out; })()`);
    lines.push(await boxes());
    const chunks = await ev(`window.__wzEd().querySelectorAll('.wz-chunk').length`);
    let state = await ev('window.__wzState()');
    const lineStart = (t, p) => t.lastIndexOf('\n', p - 1) + 1;
    const lineEnd = (t, p) => { const e = t.indexOf('\n', p); return e < 0 ? t.length : e; };
    const somewhere = () => int(state.text.length + 1);
    const put = async (a, b) => { await ev(`window.__wzSelect(${a}, ${b === undefined ? a : b})`); await settled(); };
    const range = () => { const a = somewhere(); const b = Math.min(state.text.length, a + 1 + int(r() < 0.2 ? 600 : 90)); return r() < 0.3 ? [b, a] : [a, b]; };
    // (h), first, while the chunks are as the page opened: 48 lines in fours, so a chunk begins at lines 0, 4, 8, ...
    const lineAt = (l) => state.text.split('\n').slice(0, l).reduce((s, x) => s + x.length + 1, 0);
    const see = async (name) => { state = await ev('window.__wzState()'); edges.push(`${name}\u0001${state.a},${state.f}\u0001${state.text}`); await sleep(900); state = await ev('window.__wzState()'); edges.push(`${name}, after her pause\u0001${state.a},${state.f}\u0001${state.text}`); };
    const undo = async (name) => { await key('z', 2, 90); await see(`${name}, undone`); };
    const edges = [];
    await put(lineAt(8)); await key('Backspace', 0, 8); await see('Backspace at a chunk\'s first letter'); await undo('Backspace');
    await put(lineAt(12) - 1); await key('Delete', 0, 46); await see('Delete at a chunk\'s last'); await undo('Delete');
    await put(lineAt(14) + 3, lineAt(17) + 2); await key('x', 2, 88, ['cut']); await see('a cut across two chunks'); await undo('cut');
    await put(lineAt(19) + 2, lineAt(21) + 1); await ev(`(() => { const dt = new DataTransfer(); dt.setData('text/plain', 'one\\ntwo\\n\\nthree'); window.__wzEd().dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); return true; })()`); await see('a paste over the join'); await undo('paste');
    await put(lineAt(23) + 2, lineAt(25) + 1); await app.cdp('Input.insertText', { text: 'four\nfive\n\nsix' }); await see('many lines typed over the join'); await undo('typed lines');
    // (i): twenty Enters in one place, then the pause
    await put(lineAt(30) + 1);
    const biggest = () => ev(`Math.max(0, ...[...window.__wzEd().querySelectorAll('.wz-chunk')].map((c) => c.childElementCount))`);
    for (let n = 0; n < 20; n++) await app.typeKeys('\n');
    const before = await biggest(), held = await ev('window.__wzState()');
    await sleep(1400);
    const after = await biggest(), still = await ev('window.__wzState()');
    const pause = { before, after, same: held.a === still.a && held.f === still.f && held.text === still.text };
    state = still; states.push(`twenty Enters\u0001${state.a},${state.f}\u0001${state.text}`);
    await put(somewhere());
    for (let i = 0; i < STEPS; i++) {
      const roll = r() * 100;
      let what;
      if (r() < 0.012) await sleep(900);   // her pause: the chunks are evened here, and the run goes on over them
      // a page that has grown or shrunk too far is pulled back, so the run stays among rows and chunk edges
      if (state.text.length > 9000) { what = 'trim'; await put(int(1000), int(1000) + 4000); await key('Backspace', 0, 8); }
      else if (state.text.length < 1200) { what = 'grow'; await put(somewhere()); await app.cdp('Input.insertText', { text: startText(seed + i).slice(0, 2200) }); }
      else if (roll < 22) { what = 'letter'; await app.typeKeys(WORDS[int(10)][0]); }
      else if (roll < 30) { what = 'space'; await app.typeKeys(' '); }
      else if (roll < 37) { what = 'enter'; await app.typeKeys('\n'); }
      else if (roll < 45) { what = 'back'; await key('Backspace', 0, 8); }
      else if (roll < 49) { what = 'delete'; await key('Delete', 0, 46); }
      else if (roll < 55) { what = 'back at a row start'; await put(lineStart(state.text, somewhere())); await key('Backspace', 0, 8); }
      else if (roll < 60) { what = 'delete at a row end'; await put(lineEnd(state.text, somewhere())); await key('Delete', 0, 46); }
      else if (roll < 63) { what = 'select over rows, type'; const [a, b] = range(); await put(a, b); await app.typeKeys(word()[0]); }
      else if (roll < 66) { what = 'select over rows, back'; const [a, b] = range(); await put(a, b); await key('Backspace', 0, 8); }
      else if (roll < 68) { what = 'select over rows, enter'; const [a, b] = range(); await put(a, b); await app.typeKeys('\n'); }
      else if (roll < 71) { what = 'many lines at once'; await app.cdp('Input.insertText', { text: `${word()}\n${word()} ${word()}\n\n${word()}` }); }
      else if (roll < 73) { what = 'paste many lines'; await ev(`(() => { const dt = new DataTransfer(); dt.setData('text/plain', ${J(`${word()}\n${word()}\n${word()}`)}); window.__wzEd().dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); return true; })()`); }
      else if (roll < 75) { what = 'cut'; const [a, b] = range(); await put(a, b); await key('x', 2, 88, ['cut']); }
      else if (roll < 79) { what = 'undo'; await key('z', 2, 90); }
      else if (roll < 81) { what = 'redo'; await key('y', 2, 89); }
      else if (roll < 88) { const k = [['ArrowLeft', 37], ['ArrowUp', 38], ['ArrowRight', 39], ['ArrowDown', 40], ['Home', 36], ['End', 35]][int(6)]; const shift = r() < 0.3 ? 8 : 0; what = `${shift ? 'shift ' : ''}${k[0]}`; if (k[0] === 'ArrowUp' || k[0] === 'ArrowDown') what += ' at ' + await ev('window.__wzAround()'); await key(k[0], shift, k[1]); }
      else if (roll < 88.5) { what = 'select all, then an arrow'; await key('a', 2, 65, ['selectAll']); states.push(J(await ev('window.__wzState()'))); await key(r() < 0.5 ? 'ArrowLeft' : 'ArrowRight', 0, r() < 0.5 ? 37 : 39); }
      else if (roll < 92) { what = 'an input method at a row edge'; const p = somewhere(); await put(r() < 0.5 ? lineStart(state.text, p) : lineEnd(state.text, p)); await app.ime(r() < 0.5 ? 'é' : 'ñañ'); }
      else if (roll < 96) {
        const times = r() < 0.6 ? 1 : r() < 0.5 ? 2 : 3;
        what = `press x${times}`;
        // the row is named by its place in her words and brought to the middle first, so the press never hangs on where the last step left the scroll
        const which = r(), across = r();
        const at = await ev(`new Promise((res) => { const rows = [...window.__wzEd().querySelectorAll('.wz-row')]; const row = rows[Math.floor(${which} * rows.length)]; if (!row) return res(null); row.scrollIntoView({ block: 'center' }); requestAnimationFrame(() => requestAnimationFrame(() => { const q = row.getBoundingClientRect(); res({ x: Math.round(q.left + 2 + ${across} * Math.min(q.width - 4, 500)), y: Math.round(q.top + Math.min(q.height - 2, 10)) }); })); })`);
        if (at) what += ` at ${at.x},${at.y}`;
        if (at) for (let c = 1; c <= times; c++) { await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'left', buttons: 1, clickCount: c }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'left', buttons: 0, clickCount: c }); }
      } else { what = 'caret moved'; await put(somewhere()); }
      state = await settled();
      states.push(`${what.replace(/ at .*/, '')}\u0001${state.a},${state.f}\u0001${state.text}`);
      trail.push(`${i} ${what} ${state.a},${state.f} [${state.at}] ${state.text.length} ${crypto.createHash('sha1').update(state.text).digest('hex').slice(0, 8)}`);
      if (i % 200 === 199) lines.push(await boxes());
      if (i % 40 === 39) {
        const [a, b] = range();
        await put(a, b);
        await ev('window.__wzCopied = null');
        await key('c', 2, 67, ['copy']);
        copies.push(J(await ev('window.__wzCopied')));
        inner.push(await ev(`window.__wzEd().innerText.replace(/\\u200B/g, '')`));
        await put(somewhere());
        state = await ev('window.__wzState()');
      }
    }
    await sleep(3500);   // her last words are saved at her pause
    await ev('window.wrizoFlushNow(); null');
    const saved = await ev(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === '${id}') || {}).text`);
    const mism = await ev('(window.__wzRowsMismatches || []).slice(0, 3)');
    state = await ev('window.__wzState()');
    return { states, copies, inner, saved, chunks, mism, edges, pause, lines, trail, text: state.text };
  };

  const all = [];
  for (const seed of SEEDS) {
    const flat = await run(seed, null);
    const chunked = await run(seed, { at: 8, size: 4 });
    const first = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return i; return -1; };
    const i = first(flat.states, chunked.states);
    const short = (s) => (s ?? '').split('\u0001').map((x) => x.slice(0, 200));
    ok(`A1 seed ${seed}: ${flat.states.length} steps read the same words and the same caret, with chunks and without`, i < 0, i < 0 ? '' : { step: i, flat: short(flat.states[i]), chunked: short(chunked.states[i]) });
    const c = first(flat.copies, chunked.copies);
    ok(`A2 seed ${seed}: ${flat.copies.length} copies are the same, plain and with styles`, flat.copies.length > 0 && c < 0 && flat.copies.some((x) => x !== 'null'), c < 0 ? '' : { at: c, flat: flat.copies[c]?.slice(0, 200), chunked: chunked.copies[c]?.slice(0, 200) });
    const n = first(flat.inner, chunked.inner);
    ok(`A3 seed ${seed}: the browser reads her text back the same (innerText)`, n < 0, n < 0 ? '' : { at: n });
    ok(`A4 seed ${seed}: the chunked page opens in chunks (${chunked.chunks}), and the rows' shadow check finds nothing`, chunked.chunks > 3 && flat.chunks === 0 && !chunked.mism.length && !flat.mism.length, { chunks: chunked.chunks, mism: chunked.mism });
    const e = first(flat.edges, chunked.edges);
    ok(`H seed ${seed}: ${flat.edges.length} readings across a chunk's edge are today's`, e < 0, e < 0 ? '' : { at: short(flat.edges[e])[0], flat: short(flat.edges[e])[1], chunked: short(chunked.edges[e])[1] });
    let off = null;
    const same = first(flat.states, chunked.states);
    const until = same < 0 ? Infinity : Math.floor(same / 200) + 1;
    for (let k = 0; k < Math.min(flat.lines.length, chunked.lines.length, until) && !off; k++) { const x = flat.lines[k], y = chunked.lines[k]; for (let j = 0; j < Math.max(x.length, y.length); j++) { const p = (x[j] ?? '').split(/[ ,|x]+/).map(Number), q = (y[j] ?? '').split(/[ ,|x]+/).map(Number); if (p.length !== q.length || p.some((v, n) => Math.abs(v - q[n]) > 0.5)) { off = { at: k * 200, row: j - 1, flat: (x[j] ?? '').slice(0, 160), chunked: (y[j] ?? '').slice(0, 160) }; break; } } }
    ok(`F seed ${seed}: no line stands anywhere else with chunks (${flat.lines.length} measurings)`, !off, off);
    fs.writeFileSync(path.join(dir, `trail-${seed}.txt`), flat.trail.map((l, k) => `${l}\t||\t${chunked.trail[k] ?? ''}`).join('\n'));
    ok(`I seed ${seed}: no key evened a chunk (${chunked.pause.before} rows before her pause, ${chunked.pause.after} after), and the pause moved nothing of hers`, chunked.pause.before >= 20 && chunked.pause.after <= 6 && chunked.pause.same, chunked.pause);
    ok(`A5 seed ${seed}: what is saved is what she sees`, chunked.saved === chunked.text && flat.saved === flat.text, { saved: chunked.saved?.length, seen: chunked.text.length });
    const hash = (x) => crypto.createHash('sha1').update(x.states.join('\u0002') + x.edges.join('\u0002') + x.copies.join('\u0002') + x.inner.join('\u0002')).digest('hex').slice(0, 16);
    all.push(`seed ${seed}: without ${hash(flat)}, with ${hash(chunked)}`);
    console.log('HASH ' + all.at(-1));
  }
  fs.writeFileSync(path.join(dir, 'hashes.txt'), all.join('\n') + '\n');
});

const failed = checks.filter((c) => !c.pass);
console.log(`\nFIX-DRAFT-CHUNKS VERIFY: ${failed.length ? `FAIL — ${failed.length}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
if (failed.length) process.exitCode = 1;
