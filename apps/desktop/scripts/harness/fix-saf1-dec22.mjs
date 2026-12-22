// FIX-SAF1-DEC22 - SAF-1 (Fable, Dec 22, 12:45 pm): Safari ends a composition its own way: `beforeinput` deleteCompositionText, then `beforeinput` insertFromComposition, then `compositionend` (Apple's log,
// WebKit bug 166889). Free Write took the first of them for a Backspace (`it.startsWith('delete')`): it struck the letter before. On a Mac that is how é is typed (Option e, then e).
//
// Nobody has Safari here: this is a STAND-IN for it, on Chrome. It sends those events in that order and itself makes the change to the page that a browser makes after each `beforeinput` the page did not
// cancel. Whether Safari lets them be cancelled, and whether it marks them `isComposing`, is not in Apple's log, so all four ways are run. The law: the page draws "The café", saves "The café", strikes nothing,
// and the next words she types still arrive.
//   S1  Free Write, four ways          S2  Draft, four ways (red-first only where the tree is wrong: Draft has no delete rule of its own)
//   S3  Free Write: a composition Safari abandons (deleteCompositionText, compositionend with nothing): the page is as it was, nothing struck
//   S4  Free Write: her own Backspace still strikes (the rule that stays)
// Run: node scripts/harness/fix-saf1-dec22.mjs   (from apps/desktop; Actions, or a box turn: it drives a browser)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const HOST = "document.querySelector('.forward-only-editor')";

await withHarness(async (app) => {
  const open = async (stage, base) => {
    await app.emulateDpr(1, 1366, 800);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', 'flux'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the splash gone', timeout: 15000 }); } catch { /* it may never have shown */ }
    await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'saf1-p', text: base, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
    await app.evalJs(`localStorage.setItem('wrizo-mode-page-saf1-p', ${J(stage)}); null`);
    await sleep(400);
    await app.evalJs("location.hash = '#/page/saf1-p'");
    await app.waitFor(`!!${HOST}`, { label: 'the page', timeout: 20000 });
    await sleep(900);
    // the caret at the end of her last words (Draft keeps them in rows, so the end is the last text node's end)
    await app.evalJs(`(() => { const ed = ${HOST}; ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) if (n.nodeValue.replace(/\\u200b/g, '')) last = n; const s = getSelection(); if (last) s.collapse(last, last.nodeValue.length); else s.collapse(ed, ed.childNodes.length); return true; })()`);
    await sleep(250);
  };
  // one event of the stand-in; `change` is the browser's own change to the page, made only if the page did not cancel the beforeinput. Each is its own task, as a browser's are.
  const start = () => app.evalJs(`(() => { const ed = ${HOST}; ed.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' })); return true; })()`);
  const write = (inputType, data, change, way) => app.evalJs(`(() => { const ed = ${HOST}; const s = getSelection();
    const init = { bubbles: true, inputType: ${J(inputType)}, data: ${J(data)}, isComposing: ${way.composing} };
    // Chrome drops an inputType it never fires itself (deleteCompositionText reads ''), so the stand-in's events are given Safari's names by hand
    const named = (type, more) => { const e = new InputEvent(type, { ...init, ...more }); Object.defineProperty(e, 'inputType', { value: init.inputType }); window.__safNames = (window.__safNames || []).concat(e.inputType); return e; };
    if (!ed.dispatchEvent(named('beforeinput', { cancelable: ${way.cancelable} }))) return 'cancelled';
    let c = window.__saf; if (${J(change)} === 'draft' || !c || !c.node.isConnected) { let node = s.anchorNode, at = s.anchorOffset; if (node.nodeType !== 3) { const t = document.createTextNode(''); node.insertBefore(t, node.childNodes[at] || null); node = t; at = 0; } c = window.__saf = { node, at, len: 0 }; }
    if (${J(change)} === 'delete') { const n = Math.min(c.len, c.node.length - c.at); c.node.deleteData(c.at, n); c.len = 0; s.collapse(c.node, c.at); }
    else { c.node.insertData(c.at, ${J(data || '')}); c.len = ${J((data || '').length)}; s.collapse(c.node, c.at + c.len); }
    ed.dispatchEvent(named('input', {})); return 'written'; })()`);
  const end = (data) => app.evalJs(`(() => { const ed = ${HOST}; window.__saf = null; ed.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: ${J(data)} })); return true; })()`);
  // Option e, then e: the accent is composed, then Safari swaps it for the letter
  const optionE = async (way) => {
    await start();
    await write('insertCompositionText', '´', 'draft', way); await sleep(120);
    await write('deleteCompositionText', null, 'delete', way); await sleep(120);
    await write('insertFromComposition', 'é', 'insert', way); await sleep(60);
    await end('é'); await sleep(300);
  };
  const drawn = () => app.evalJs(`(() => { const c = ${HOST}.cloneNode(true); c.querySelectorAll('.md-eof-guard').forEach((e) => e.remove()); return c.textContent.replace(/\\u00a0/g, ' ').replace(/\\u200b/g, ''); })()`);
  const struck = () => app.evalJs(`[...${HOST}.querySelectorAll('.fo-struck')].map((e) => e.textContent).join('|')`);
  const stored = async () => {
    await app.evalJs("location.hash = '#/drawers'"); await sleep(1200); await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 }); await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()'); await sleep(300);
    return app.evalJs("(() => { const rows = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const r = rows.find((x) => x.id === 'saf1-p'); return r ? String(r.text) : null; })()");
  };
  const run = async (label, stage, base, act, wantDrawn, wantKept, wantStruck = '') => {
    try {
      await open(stage, base);
      await act();
      const d = await drawn(), x = await struck(), k = await stored();
      const detail = J({ drawn: d, kept: k, struck: x });
      ok(`${label}: nothing she did not strike is struck`, x === wantStruck, detail);
      ok(`${label}: the page draws "${wantDrawn}"`, d === wantDrawn, detail);
      ok(`${label}: it saves "${wantKept}"`, k === wantKept, detail);
    } catch (e) { ok(`${label}: the scenario ran`, false, String(e && e.message || e).slice(0, 300)); }
  };
  const ways = [{ cancelable: true, composing: true }, { cancelable: true, composing: false }, { cancelable: false, composing: true }, { cancelable: false, composing: false }];
  const said = (w) => `cancelable ${w.cancelable ? 'yes' : 'no'}, isComposing ${w.composing ? 'yes' : 'no'}`;
  for (const way of ways) {
    await run(`S1 Free Write, é (${said(way)})`, 'journal', 'The caf', async () => { await optionE(way); await app.type(' ok'); await sleep(250); }, 'The café ok', 'The café ok');
    await run(`S2 Draft, é (${said(way)})`, 'drafting', 'The caf', async () => { await optionE(way); await app.type(' ok'); await sleep(250); }, 'The café ok', 'The café ok');
  }
  for (const way of [ways[0], ways[2]]) {
    await run(`S3 Free Write, a composition abandoned (${said(way)})`, 'journal', 'The caf', async () => {
      await start(); await write('insertCompositionText', '´', 'draft', way); await sleep(120); await write('deleteCompositionText', null, 'delete', way); await sleep(120); await end(''); await sleep(300);
      await app.type('e'); await sleep(250);
    }, 'The cafe', 'The cafe');
  }
  ok('MUT-NAMES the stand-in events carry the names Safari sends', (await app.evalJs("(() => { const e = new InputEvent('beforeinput', { inputType: 'deleteCompositionText' }); Object.defineProperty(e, 'inputType', { value: 'deleteCompositionText' }); const d = document.createElement('div'); let got = null; d.addEventListener('beforeinput', (x) => { got = x.inputType; }); d.dispatchEvent(e); return got; })()")) === 'deleteCompositionText');
  await run('S4 Free Write, her own Backspace still strikes', 'journal', 'The cafx', async () => {
    const p = { key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8, nativeVirtualKeyCode: 8 }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(200);
    await app.type('e'); await sleep(250);
  }, 'The cafxe', 'The cafe', 'x');
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${c.detail}]`);
{
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'fix-saf1');
  try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'checks.json'), JSON.stringify(checks, null, 1)); } catch { /* no place to keep it */ }
}
const pass = checks.length > 0 && checks.every((c) => c.pass);
console.log(`SAF1 VERIFY: ${pass ? 'PASS' : 'FAIL'} (${checks.filter((c) => c.pass).length}/${checks.length})`);
process.exit(pass ? 0 : 1);
