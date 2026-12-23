// FIX-KEY-COST-DEC23 - what a letter costs on a long Free Write page (Fable, Dec 23: "bring 50,000 words down to what 20,000 cost"). After every render the editor put her caret back at the end (removeAllRanges +
// addRange): at 50,000 words about 8 ms of each key, the dearest thing it did. Now a letter is written into the word's own text node and the caret, which stands after that node, is left where it is.
//   K1  typing within and across words places the caret NOT ONCE (red before: every key)
//   K2  the letters go into one text node: the word span is not written from a string on every letter
//   K3  her words and her caret are as before: drawn and saved as typed, the caret at the tip, one selectionchange a key still reaches those who listen (the drawn block caret, the way back, the page breaks)
//   K4  after a strike, after Enter, and after she walks into the middle: the caret is at the tip again and the next letter lands there
//   K5  Flux's drawn block caret still moves with each letter, onto the next word after a space, and down to a new line after Enter
// Two pictures at 2560 (Flux, Machina) are kept beside the run, caret and all.
// MUT the reader of K1 goes red on a page that places the caret by hand.
// Run: node scripts/harness/fix-key-cost-dec23.mjs   (from apps/desktop; Actions, or a box turn: it drives a browser)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const HOST = "document.querySelector('.forward-only-editor')";
// counts every way a script can place the caret, and every selectionchange
const SPY = `(() => { if (window.__kc) return true; const S = window.__kc = { placed: 0, changed: 0 };
  for (const m of ['removeAllRanges', 'addRange', 'collapse', 'collapseToEnd', 'collapseToStart', 'setBaseAndExtent', 'setPosition', 'extend', 'selectAllChildren']) { const o = Selection.prototype[m]; if (o) Selection.prototype[m] = function (...a) { S.placed += 1; return o.apply(this, a); }; }
  document.addEventListener('selectionchange', () => { S.changed += 1; }); return true; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); null");
  await app.reload();
  const base = Array.from({ length: 12 }, (_, i) => `Line ${i + 1}: the river ran under the window of the room.`).join('\n') + '\nShe';
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'kc-p', text: base, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await ev("localStorage.setItem('wrizo-mode-page-kc-p', 'journal'); null");
  await sleep(400);
  await ev("location.hash = '#/page/kc-p'");
  await app.waitFor(`!!${HOST}`, { label: 'the page', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 15000 }); } catch { /* none */ }
  await sleep(1500);
  await ev(`(() => { const ed = ${HOST}; ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
  await sleep(300);
  const type = async (t) => { for (const c of t) { await app.typeKeys(c); await sleep(40); } await sleep(150); };
  const wordNode = () => ev(`(() => { const w = ${HOST}.lastElementChild; return w && w.classList.contains('fo-word') && w.firstChild && w.firstChild.nodeType === 3 ? w.firstChild : null; })()`);
  const tip = () => ev(`(() => { const ed = ${HOST}; const s = getSelection(); if (!s.rangeCount || !s.isCollapsed || !ed.contains(s.anchorNode)) return false; const r = document.createRange(); r.setStart(s.anchorNode, s.anchorOffset); r.setEnd(ed, ed.childNodes.length); return r.toString().replace(/\\u200b/g, '') === ''; })()`);
  const drawn = () => ev(`(() => { const c = ${HOST}.cloneNode(true); c.querySelectorAll('.md-eof-guard').forEach((e) => e.remove()); return c.textContent.replace(/\\u00a0/g, ' '); })()`);
  const caretX = () => ev("(() => { const c = document.querySelector('.flux-block-caret'); if (!c) return null; const r = c.getBoundingClientRect(); return r.width ? Math.round(r.left) : null; })()");

  await type(' wri');
  await ev(SPY);
  await ev(`(() => { const w = ${HOST}.lastElementChild; window.__kcNode = w.firstChild; return true; })()`);
  const x0 = await caretX();
  await type('t');
  const x1 = await caretX();
  await type('er');
  const inWord = await ev('({ ...window.__kc })');
  const sameNode = await ev(`(() => { const w = ${HOST}.lastElementChild; return !!window.__kcNode && w.firstChild === window.__kcNode && window.__kcNode.data === 'writer'; })()`);
  ok('K1 three letters inside a word place the caret not once', inWord.placed === 0, inWord);
  ok('K2 the letters go into the word\'s own text node', sameNode, { sameNode, node: await ev(`${HOST}.lastElementChild.innerHTML`) });
  ok('K3 each key still tells those who listen that the caret moved', inWord.changed >= 3, inWord);
  ok('K5 the drawn block caret moves with a letter', x0 !== null && x1 !== null && x1 > x0, { x0, x1 });
  await type(' kept on');
  const across = await ev('({ ...window.__kc })');
  ok('K1 across a space and a new word the caret is still not placed', across.placed === 0, across);
  ok('K3 her words are drawn as typed, the caret at the tip', (await drawn()).endsWith('She writer kept on') && (await tip()) === true, { drawn: (await drawn()).slice(-30), tip: await tip() });
  // MUT: the reader sees a placed caret
  await ev("(() => { const s = getSelection(); const r = s.getRangeAt(0).cloneRange(); s.removeAllRanges(); s.addRange(r); return true; })()");
  ok('MUT a caret placed by hand is counted', (await ev('window.__kc.placed')) >= 2);

  const press = async (key, code, vk, mods = 0) => { const p = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mods }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(200); };
  await press('Backspace', 'Backspace', 8);
  await type('e');
  ok('K4 after a strike the caret is at the tip and the next letter lands there', (await drawn()).endsWith('She writer kept one') && (await tip()) === true, { drawn: (await drawn()).slice(-30) });
  await app.typeKeys('\n'); await sleep(250);
  await type('by the fire');
  ok('K4 after Enter the letters land on the new line, the caret at the tip', (await drawn()).endsWith('\nby the fire') && (await tip()) === true, { drawn: (await drawn()).slice(-30) });
  for (let i = 0; i < 6; i += 1) await press('ArrowLeft', 'ArrowLeft', 37);
  const walked = await tip();
  await type('s');
  ok('K4 walked into the middle, then a letter: it lands at the tip and the caret follows it', walked === false && (await drawn()).endsWith('by the fires') && (await tip()) === true, { walked, drawn: (await drawn()).slice(-30) });
  // K5 after a space and after Enter: the drawn caret stands right after her last character (the page scrolls under a new line, so it is measured against the letter, not the screen)
  const atLast = () => ev(`(() => { const c = document.querySelector('.flux-block-caret'); const ed = ${HOST}; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) if (n.nodeValue.replace(/\\u200b/g, '')) last = n; if (!c || !last) return null; const r = document.createRange(); r.setStart(last, last.nodeValue.length - 1); r.setEnd(last, last.nodeValue.length); const g = r.getBoundingClientRect(), b = c.getBoundingClientRect(); return { dx: Math.round(b.left - g.right), dy: Math.round((b.top + b.height / 2) - (g.top + g.height / 2)), ch: last.nodeValue.slice(-1), y: Math.round(g.top) }; })()`);
  const near = (m) => !!m && Math.abs(m.dx) <= 4 && Math.abs(m.dy) <= 6;
  await type(' '); await sleep(600); const sp = await atLast(); await app.typeKeys('\n'); await sleep(400); await type('now'); await sleep(900); const nx = await atLast();
  ok('K5 after a space the drawn caret stands right after it', near(sp) && sp.ch === ' ', sp);
  ok('K5 after Enter and three letters it stands right after the last of them, on the new line', near(nx) && nx.ch === 'w', nx);
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'key-cost');
  fs.mkdirSync(dir, { recursive: true });
  const shot = async (name) => fs.writeFileSync(path.join(dir, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await app.emulateDpr(1, 2560, 1250); await sleep(900); await type(' here'); await shot('flux-2560-typing');
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(900);
  await ev(`(() => { ${HOST}.focus(); return true; })()`); await type(' and on'); await shot('machina-2560-typing');
  await app.emulateDpr(1, 1366, 768); await ev("window.wrizoTheme.set('flux'); null"); await sleep(600);
  await ev("location.hash = '#/drawers'"); await sleep(1200);
  await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 });
  await ev('window.wrizoFlushNow(); null'); await sleep(300);
  const kept = await ev("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'kc-p') || {}).text ?? null");
  // the Backspace struck the 'n' she had just typed, so what is kept is 'kept oe' (the struck letter is drawn, not saved)
  ok('K3 what is saved is her words, the struck letter gone', typeof kept === 'string' && kept.endsWith('She writer kept oe\nby the fires \nnow here and on'), String(kept).slice(-60));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 300)}]`);
const pass = checks.length > 0 && checks.every((c) => c.pass);
console.log(`KEY-COST VERIFY: ${pass ? 'PASS' : 'FAIL'} (${checks.filter((c) => c.pass).length}/${checks.length})`);
process.exit(pass ? 0 : 1);
