// FIX-DICT1-DEC22 - DICT-1 (Fable, Dec 22, 9:25 am: "yes, and it goes first. Every word typed on a tablet's own keyboard comes that way"). Free Write drew a COMPOSED word twice: a soft keyboard or dictation
// composes, the browser writes the words into the page's host itself, then Free Write appends the same words from its model (since #110 the host is appended to, not written whole), and the browser's copy stays.
//
// THE LAW: after a composition ends, the page draws exactly what Free Write's model holds: the word once, at the tip, and nothing of the browser's own left anywhere in the host.
//
//   D1  a composed word; a phrase revised while it is heard; word after word, as a soft keyboard sends them (in Flux, Arbor, Machina, Nomad)
//   D2  typed keys and a strike between compositions: still once (nothing of ours is ever taken back)
//   D3  a page born empty; a page that ends in a new line; after a strike
//   D4  a press in the MIDDLE of the page, or a SELECTION, then a composition: the old words stay as they are, the new word enters at the tip (forward-only)
//   D5  a composition abandoned (nothing committed); a delete that stops one: no trace of the draft, and the NEXT composed word is still taken
//   D6  nothing new in the keystroke that a writer would feel: on a long page the committed words keep their own DOM node (the page is not written whole), no scroller moves at the commit, the caret is at the tip
// MUT lines prove each reader can go RED. Red first on main for D1 to D4.
// Run: node scripts/harness/fix-dict1-dec22.mjs   (from apps/desktop; Actions, or a box turn: it drives a browser)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const ED = '.forward-only-editor';
const HOST = `document.querySelector(${J(ED)})`;

await withHarness(async (app) => {
  const boot = async (theme) => {
    await app.emulateDpr(1, 1366, 800);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the splash gone', timeout: 15000 }); } catch { /* it may never have shown */ }
  };
  const open = async (theme, base) => {
    await boot(theme);
    await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'dict1-p', text: base, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
    await app.evalJs("localStorage.setItem('wrizo-mode-page-dict1-p', 'journal'); null");
    await sleep(400);
    await app.evalJs("location.hash = '#/page/dict1-p'");
    await app.waitFor(`!!${HOST}`, { label: 'the page', timeout: 20000 });
    await sleep(900);
    await app.evalJs(`(() => { const ed = ${HOST}; ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
    await sleep(250);
  };
  // what the page DRAWS: the host's characters, less the zero-width guard a page ending in a new line carries
  const drawn = () => app.evalJs(`(() => { const c = ${HOST}.cloneNode(true); c.querySelectorAll('.md-eof-guard').forEach((e) => e.remove()); return c.textContent.replace(/\\u00a0/g, ' '); })()`);
  // the host holds the model's spans and nothing else (a browser's draft is a bare text node, or a span of its own)
  const shape = () => app.evalJs(`(() => [...${HOST}.childNodes].filter((n) => !(n.nodeType === 1 && (n.classList.contains('fo-run') || n.classList.contains('fo-word')))).map((n) => n.nodeName + ':' + (n.textContent || '').slice(0, 30)))()`);
  const caretAtTip = () => app.evalJs(`(() => { const ed = ${HOST}; const s = getSelection(); if (!s.rangeCount || !s.isCollapsed || !ed.contains(s.anchorNode)) return false; const r = document.createRange(); r.setStart(s.anchorNode, s.anchorOffset); r.setEnd(ed, ed.childNodes.length); return r.toString().replace(/\\u200b/g, '') === ''; })()`);
  // what is KEPT: the page's text as saved when she leaves it
  const stored = async () => {
    await app.evalJs("location.hash = '#/drawers'"); await sleep(1200); await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 }); await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()'); await sleep(300);
    return app.evalJs("(() => { const rows = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const r = rows.find((x) => x.id === 'dict1-p'); return r ? String(r.text) : null; })()");
  };
  const hear = async (hyps, final) => { for (const h of hyps) { await app.imeCompose(h); await sleep(100); } await app.cdp('Input.insertText', { text: final }); await sleep(200); };
  const word = async (w) => { await app.ime(w); await sleep(200); };
  const backspace = async () => { const p = { key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8, nativeVirtualKeyCode: 8 }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(150); };

  // one scenario: open the page, do what she does, then hold the four readers to the model
  const scenario = async (name, theme, base, act, want, kept) => {
    const label = `${name} ${theme}`;
    try {
      await open(theme, base);
      await act();
      await sleep(400);
      const d = await drawn(), s = await shape(), c = await caretAtTip();
      const dataTheme = await app.evalJs('document.documentElement.getAttribute("data-theme")');
      const k = await stored();
      const detail = J({ drawn: d.slice(-90), want: want.slice(-90), kept: k === null ? null : k.slice(-90), extra: s, dataTheme });
      ok(`${label}: the page draws each word once, where the model has it`, d === want, detail);
      ok(`${label}: the host holds the model's spans and nothing of the browser's`, s.length === 0, detail);
      ok(`${label}: what is saved is what she meant`, k === kept, detail);
      ok(`${label}: the caret stands at the tip`, c === true, detail);
    } catch (e) { ok(`${label}: the scenario ran`, false, String(e && e.message || e).slice(0, 300)); }
  };
  const same = async (name, theme, base, act, text) => scenario(name, theme, base, act, text, text);

  for (const theme of ['flux', 'plateau', 'machina', 'nomad']) {
    await same('D1 a composed word', theme, 'Start. ', () => word('harbour'), 'Start. harbour');
    await same('D1 a phrase revised as it is heard', theme, 'Start. ', () => hear(['the harbor', 'the harbour was', 'the harbour was quiet'], 'the harbour was quiet'), 'Start. the harbour was quiet');
    await same('D1 word after word', theme, 'Start.', async () => { await word(' one'); await word(' two'); await word(' three'); }, 'Start. one two three');
  }
  await scenario('D2 keys and a strike between compositions', 'flux', 'Start.', async () => { await word(' one'); await app.type(' two'); await sleep(150); await word(' three'); await backspace(); await word(' four'); }, 'Start. one two three four', 'Start. one two thre four');
  await same('D3 a page born empty', 'flux', '', async () => { await word('harbour'); await word(' lights'); }, 'harbour lights');
  await same('D3 a page ending in a new line', 'flux', 'Start.\n', () => word('harbour'), 'Start.\nharbour');
  await scenario('D3 after a strike', 'flux', 'Start.', async () => { await backspace(); await word(' harbour'); }, 'Start. harbour', 'Start harbour');
  const arrowLeft = async (n) => { const p = { key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37, nativeVirtualKeyCode: 37 }; for (let i = 0; i < n; i += 1) { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); } await sleep(200); };
  const afterCaret = () => app.evalJs(`(() => { const ed = ${HOST}; const s = getSelection(); if (!s.rangeCount || !ed.contains(s.anchorNode)) return -1; const r = document.createRange(); r.setStart(s.anchorNode, s.anchorOffset); r.setEnd(ed, ed.childNodes.length); return r.toString().length; })()`);
  await same('D4 the caret walked into the middle, then a composition', 'flux', 'The harbour was quiet. ', async () => {
    await arrowLeft(9);
    const inside = await afterCaret();
    ok('D4 the arrows put the caret in the middle (the scenario is what it says)', inside === 9, String(inside));
    await word('Then');
  }, 'The harbour was quiet. Then');
  await same('D4 a selection, then a composition', 'flux', 'I saw their boats ', async () => {
    const got = await app.evalJs(`(() => { const ed = ${HOST}; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.nodeValue.indexOf('their'); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 5); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return s.toString(); } } return ''; })()`);
    ok('D4 the word was selected (the scenario is what it says)', got === 'their', got);
    await word('there');
  }, 'I saw their boats there');
  await same('D5 a composition abandoned', 'flux', 'Start. ', async () => { await app.imeCompose('harb'); await sleep(150); await app.imeCompose(''); await sleep(250); }, 'Start. ');
  try {   // D5 - a delete arriving mid-composition (synthetic: CDP's IME sends none). The law: no trace of the draft, and the page draws what it keeps
    await open('flux', 'Start. ');
    await app.evalJs(`(() => { window.__dictLog = []; const ed = ${HOST}; for (const t of ['compositionstart', 'compositionend', 'beforeinput', 'input']) ed.addEventListener(t, (e) => window.__dictLog.push(t + (e.inputType ? ':' + e.inputType : '') + (e.data != null ? '=' + e.data : '')), true); return true; })()`);
    await app.imeCompose('harb'); await sleep(150);
    await app.evalJs(`${HOST}.dispatchEvent(new InputEvent('beforeinput', { inputType: 'deleteContentBackward', bubbles: true, cancelable: true })); null`);
    await sleep(200); await app.imeCompose(''); await sleep(200);
    const afterDelete = await drawn(), extra = await shape();
    await word('x'); await sleep(300);
    const d = await drawn(), log = await app.evalJs('window.__dictLog'), k = await stored();
    const detail = J({ afterDelete, drawn: d, kept: k, extra, log });
    ok('D5 a delete that stops a composition: no trace of the draft', !afterDelete.includes('harb') && extra.length === 0, detail);
    // 'Start. ' less the struck space is 'Start.'; whatever of the next word the model took, the page draws that and no more
    ok('D5 a delete that stops a composition: the page draws what it keeps', k !== null && d === 'Start. ' + k.slice('Start.'.length), detail);
    // the aborted composition sends no compositionend (the log: a NEW compositionstart follows the delete), so the skip it armed must not swallow the next word
    ok('D5 a delete that stops a composition: the next composed word is kept', k === 'Start.x' && d === 'Start. x', detail);
  } catch (e) { ok('D5 a delete that stops a composition: the scenario ran', false, String(e && e.message || e).slice(0, 300)); }

  // D6 - a long page, scrolled to its tip
  try {
    const long = Array.from({ length: 70 }, (_, i) => `Line ${i + 1} of the long page, and the harbour is quiet.`).join('\n') + '\nStart. ';
    await open('flux', long);
    const scrolls = () => app.evalJs(`(() => { const out = []; for (let e = ${HOST}; e; e = e.parentElement) out.push(Math.round(e.scrollTop)); return out; })()`);
    const mark = () => app.evalJs(`(() => { const r = ${HOST}.querySelector('.fo-run'); if (!r) return false; r.__dictKept = 1; return true; })()`);
    const still = () => app.evalJs(`${HOST}.querySelector('.fo-run').__dictKept === 1`);
    await word('one '); const marked = await mark();
    await app.imeCompose('the harbour was quiet and the boats'); await sleep(400);
    const before = await scrolls();
    await app.cdp('Input.insertText', { text: 'the harbour was quiet and the boats' }); await sleep(500);
    const after = await scrolls(), kept = await still(), tip = await caretAtTip(), d = await drawn();
    ok('D6 a long page: it is scrolled (the scenario is what it says)', before.some((n) => n > 0), J(before));
    ok('D6 a long page: the committed words keep their own node (the page is not written whole)', marked && kept === true, J({ marked, kept }));
    ok('D6 a long page: no scroller moves at the commit', J(before) === J(after), J({ before, after }));
    ok('D6 a long page: the caret stands at the tip', tip === true, '');
    ok('D6 a long page: the words are drawn once', d === long + 'one the harbour was quiet and the boats', J({ tail: d.slice(-110) }));
    // MUT - the readers see a fault
    await app.evalJs(`${HOST}.appendChild(document.createTextNode('harbour')); null`);
    ok('MUT-SHAPE a bare text node in the host is seen', (await shape()).length === 1);
    ok('MUT-DRAWN and it is read as drawn text', (await drawn()).endsWith('boatsharbour'));
    await app.evalJs(`(() => { const ed = ${HOST}; const r = document.createRange(); r.setStart(ed, 0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
    ok('MUT-CARET a caret at the start is not at the tip', (await caretAtTip()) === false);
    await app.evalJs(`(() => { const ed = ${HOST}; ed.innerHTML = ed.innerHTML; return true; })()`);
    ok('MUT-KEPT a host written whole loses the mark', (await app.evalJs(`${HOST}.querySelector('.fo-run').__dictKept === 1`)) === false);
  } catch (e) { ok('D6 a long page: the scenario ran', false, String(e && e.message || e).slice(0, 300)); }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${c.detail}]`);
{   // the lines are kept as a file beside the frames (Actions uploads $RUNNER_TEMP/suite): a passing run keeps no console output
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'fix-dict1');
  try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'checks.json'), JSON.stringify(checks, null, 1)); } catch { /* no place to keep it */ }
}
const pass = checks.length > 0 && checks.every((c) => c.pass);
console.log(`DICT1 VERIFY: ${pass ? 'PASS' : 'FAIL'} (${checks.filter((c) => c.pass).length}/${checks.length})`);
process.exit(pass ? 0 : 1);
