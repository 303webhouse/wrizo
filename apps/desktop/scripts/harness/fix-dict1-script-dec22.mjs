// FIX-DICT1-SCRIPT-DEC22 - DICT-1 and SAF-1 on a SCREENPLAY's Free Write. Free Write on a script is its own writing path (components/script/elements.tsx), with the same two rules as the prose page's and the same two
// faults: it takes a composed word from the browser and writes it a second time on the line, and it takes Safari's deleteCompositionText for her Backspace. Step 0 did not try a screenplay; this does.
//   C1  a composed word; a phrase revised as it is heard; word after word; a word composed after a strike - each drawn once, saved once, and nothing of the browser's left on the line
//   C2  a composition abandoned: the line as it was
//   C3  a delete that stops a composition (synthetic): the NEXT composed word is still taken
//   S1  Safari's three events (a stand-in on Chrome, the four ways it could send them): the line draws and saves "é", strikes nothing
//   S2  her own Backspace still strikes
// Run: node scripts/harness/fix-dict1-script-dec22.mjs   (from apps/desktop; Actions, or a box turn: it drives a browser)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const ACT = "document.querySelector('.script-sheet .script-el-active')";
const LINE = 'She waits.';

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false;
    for (const dx of [-60, -8, 0]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx, y: p.y, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
    await app.waitFor(`!!document.querySelector('.desk-frame-host[data-chrome-receded="false"]')`, { label: 'the toolbar', timeout: 4000 }).catch(() => {});
    await sleep(300);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(700);
    return true;
  };
  const toEnd = () => app.evalJs(`(() => { const a = ${ACT}; if (!a) return null; a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
  // a screenplay, open, in Free Write, the caret at the end of its last line
  const open = async () => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
    await app.evalJs(`(() => {
      const W = window;
      const work = W.wrizoCreateDrawer('Work');
      const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
      const heading = { id: 'h', t: 'scene', text: 'INT. KITCHEN - DAY' }, body = [{ id: 'a', t: 'action', text: ${J(LINE)} }];
      W.wrizoCreateJournalPage({ id: 'sc-1', text: 'INT. KITCHEN - DAY\\n\\n' + ${J(LINE)}, createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', pageType: 'script', projectId: doc.id, orderIndex: 0 });
      W.wrizoPatchEntry('sc-1', { script: { v: 1, scenes: [{ id: 'h', heading, body }] } });
      W.wrizoFlushNow();
      return null;
    })()`);
    await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/sc-1'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.script-sheet .script-el') && !!document.querySelector('.reorg-top .desk-mode-strip')", { label: 'the screenplay', timeout: 15000 });
    await sleep(1200);
    await press('.script-sheet .script-el[data-doc-index="1"]');
    await press('.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
    await sleep(900);
    await app.waitFor(`!!${ACT}`, { label: 'the open line', timeout: 8000 });
    await toEnd(); await sleep(250);
  };
  const line = () => app.evalJs(`(() => { const a = ${ACT}; return a ? { drawn: a.textContent.replace(/\\u00a0/g, ' ').replace(/\\u200b/g, ''), struck: [...a.querySelectorAll('.fo-struck')].map((e) => e.textContent).join(''), extra: [...a.childNodes].filter((n) => !(n.nodeType === 1 && n.classList.contains('fo-run'))).map((n) => n.nodeName + ':' + (n.textContent || '').slice(0, 30)), zoom: document.querySelector('.mode-pagecol')?.getAttribute('data-zoom') === 'true' } : null; })()`);
  // the saved words of that line: the page saves its lines a moment after the last key
  const stored = async () => {
    await sleep(2600);
    await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 });
    await app.evalJs('window.wrizoFlushNow(); null');
    return app.evalJs("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'sc-1'); const els = (e?.script?.scenes || []).flatMap((s) => [s.heading, ...s.body]); return els[1] ? els[1].text : null; })()");
  };
  const word = async (w) => { await app.ime(w); await sleep(200); };
  const backspace = async () => { const p = { key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8, nativeVirtualKeyCode: 8 }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(150); };
  const run = async (label, act, wantDrawn, wantKept, wantStruck = '') => {
    try {
      await open();
      const was = await line();
      await act();
      await sleep(300);
      const l = await line(), k = await stored();
      const detail = J({ was: was && was.drawn, now: l, kept: k });
      ok(`${label}: the scenario is what it says (the screenplay's Free Write)`, !!was && was.zoom && was.drawn === LINE, detail);
      ok(`${label}: the line draws "${wantDrawn}"`, !!l && l.drawn === wantDrawn, detail);
      ok(`${label}: nothing of the browser's is left on the line`, !!l && l.extra.length === 0, detail);
      ok(`${label}: nothing she did not strike is struck`, !!l && l.struck === wantStruck, detail);
      ok(`${label}: it saves "${wantKept}"`, k !== null && k.trimEnd() === wantKept, detail);
    } catch (e) { ok(`${label}: the scenario ran`, false, String(e && e.message || e).slice(0, 300)); }
  };

  await run('C1 a composed word', () => word(' harbour'), 'She waits. harbour', 'She waits. harbour');
  await run('C1 a phrase revised as it is heard', async () => { for (const h of [' the harbor', ' the harbour was', ' the harbour was quiet']) { await app.imeCompose(h); await sleep(100); } await app.cdp('Input.insertText', { text: ' the harbour was quiet' }); await sleep(200); }, 'She waits. the harbour was quiet', 'She waits. the harbour was quiet');
  await run('C1 word after word', async () => { await word(' one'); await word(' two'); await word(' three'); }, 'She waits. one two three', 'She waits. one two three');
  await run('C1 a word after a strike', async () => { await backspace(); await word(' harbour'); }, 'She waits. harbour', 'She waits harbour', '.');
  await run('C2 a composition abandoned', async () => { await app.imeCompose('harb'); await sleep(150); await app.imeCompose(''); await sleep(250); }, 'She waits.', 'She waits.');

  await run('C3 a delete that stops a composition, then the next word', async () => {
    await app.imeCompose('harb'); await sleep(150);
    await app.evalJs(`${ACT}.dispatchEvent(new InputEvent('beforeinput', { inputType: 'deleteContentBackward', bubbles: true, cancelable: true })); null`);
    await sleep(200); await app.imeCompose(''); await sleep(200); await word('x');
  }, 'She waits.x', 'She waitsx', '.');

  // S1 - Safari's way of ending a composition (see fix-saf1-dec22.mjs for the stand-in's terms)
  const start = () => app.evalJs(`(() => { ${ACT}.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' })); return true; })()`);
  const write = (inputType, data, change, way) => app.evalJs(`(() => { const ed = ${ACT}; const s = getSelection();
    const init = { bubbles: true, inputType: ${J(inputType)}, data: ${J(data)}, isComposing: ${way.composing} };
    // Chrome drops an inputType it never fires itself (deleteCompositionText reads ''), so the stand-in's events are given Safari's names by hand
    const named = (type, more) => { const e = new InputEvent(type, { ...init, ...more }); Object.defineProperty(e, 'inputType', { value: init.inputType }); window.__safNames = (window.__safNames || []).concat(e.inputType); return e; };
    if (!ed.dispatchEvent(named('beforeinput', { cancelable: ${way.cancelable} }))) return 'cancelled';
    let c = window.__saf; if (${J(change)} === 'draft' || !c || !c.node.isConnected) { let node = s.anchorNode, at = s.anchorOffset; if (node.nodeType !== 3) { const before = node.childNodes[at - 1]; let inner = before; while (inner && inner.nodeType !== 3) inner = inner.lastChild; if (inner) { node = inner; at = inner.nodeValue.length; } else { const t = document.createTextNode(''); node.insertBefore(t, node.childNodes[at] || null); node = t; at = 0; } } c = window.__saf = { node, at, len: 0 }; }
    if (${J(change)} === 'delete') { const n = Math.min(c.len, c.node.length - c.at); c.node.deleteData(c.at, n); c.len = 0; s.collapse(c.node, c.at); }
    else { c.node.insertData(c.at, ${J(data || '')}); c.len = ${J((data || '').length)}; s.collapse(c.node, c.at + c.len); }
    ed.dispatchEvent(named('input', {})); return 'written'; })()`);
  const end = (data) => app.evalJs(`(() => { window.__saf = null; ${ACT}.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: ${J(data)} })); return true; })()`);
  for (const way of [{ cancelable: true, composing: true }, { cancelable: true, composing: false }, { cancelable: false, composing: true }, { cancelable: false, composing: false }]) {
    await run(`S1 é, Safari's way (cancelable ${way.cancelable ? 'yes' : 'no'}, isComposing ${way.composing ? 'yes' : 'no'})`, async () => {
      await start(); await write('insertCompositionText', '´', 'draft', way); await sleep(120); await write('deleteCompositionText', null, 'delete', way); await sleep(120); await write('insertFromComposition', 'é', 'insert', way); await sleep(60); await end('é'); await sleep(300);
    }, 'She waits.é', 'She waits.é');
  }
  ok('MUT-NAMES the stand-in events carry the names Safari sends', (await app.evalJs("(() => { const e = new InputEvent('beforeinput', { inputType: 'deleteCompositionText' }); Object.defineProperty(e, 'inputType', { value: 'deleteCompositionText' }); const d = document.createElement('div'); let got = null; d.addEventListener('beforeinput', (x) => { got = x.inputType; }); d.dispatchEvent(e); return got; })()")) === 'deleteCompositionText');
  await run('S2 her own Backspace still strikes', () => backspace(), 'She waits.', 'She waits', '.');
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${c.detail}]`);
{
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'fix-dict1-script');
  try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'checks.json'), JSON.stringify(checks, null, 1)); } catch { /* no place to keep it */ }
}
const pass = checks.length > 0 && checks.every((c) => c.pass);
console.log(`DICT1-SCRIPT VERIFY: ${pass ? 'PASS' : 'FAIL'} (${checks.filter((c) => c.pass).length}/${checks.length})`);
process.exit(pass ? 0 : 1);
