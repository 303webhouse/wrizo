// HOW MANY WORDS SHE HAS CHOSEN (Fable, Dec 25; store/chosenWords.ts, components/PageCount.tsx). Every writer asks it of a passage, and nothing answered.
//   C1  a passage chosen on her Page: the page's number at the foot gives way to its count, the right one; let go, the number is back
//   C2  one word chosen counts nothing; the whole Page chosen is the Page's own count
//   C3  a screenplay
//   C5  a screenplay has its count at the foot in every look (components/ScriptFoot.tsx): only Flux's had one
//   C4  Ctrl + Home shows her Page from its very top
// Run: node scripts/harness/chosen-words-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const LINE = 'The tide came in under the door and Maren counted the hulls again, nine in and one out, and wrote the number down in the book.';
const TEXT = Array.from({ length: 60 }, () => LINE).join('\\n\\n'), WORDS = LINE.split(' ').length;
const FOOT = "(() => { const e = [...document.querySelectorAll('.wz-pagecount')].find((x) => x.getClientRects().length); return e ? { said: e.textContent, n: e.dataset.chosenWords ?? null } : null; })()";

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 9000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux'], ['nomad', 'Nomad']]) {
      try {
        await app.emulateDpr(1, 1366, 768);
        await ev("location.hash = '#/'; true"); await sleep(200);
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', '${theme}'); true`);
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
        await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z'; W.wrizoCreateJournalPage({ id: 'cw', text: '${TEXT}', createdAt: now, source: 'page', origin: 'loose', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-cw', 'drafting');
          W.wrizoCreateJournalPage({ id: 'cw-script', text: 'INT. HARBOR - NIGHT', createdAt: now, source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('cw-script', { script: { v: 1, scenes: [{ id: 'cw-0', heading: { id: 'cw-0', t: 'scene', text: 'INT. HARBOR - NIGHT' }, body: [{ id: 'cw-1', t: 'action', text: 'Maren counts the ropes and the lamp burns low.' }, { id: 'cw-2', t: 'action', text: 'She waits.' }] }] } }); W.wrizoFlushNow(); return true; })()`);
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
        const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); await soft("!!document.querySelector('.forward-only-editor, .script-sheet') && !document.querySelector('.wz-splash')", 20000); await sleep(1600); };
        // chosen as a person's hand would leave it: a range over the words from one row to another
        const choose = async (from, to, q = '.forward-only-editor .wz-row') => { await ev(`(() => { const rows = [...document.querySelectorAll(${J(q)})].filter((r) => r.textContent.trim()), a = rows[${from}], b = rows[${to}]; const g = document.createRange(); g.setStart(a, 0); g.setEnd(b, b.childNodes.length); (a.closest('[contenteditable="true"]') ?? document.body).focus?.(); const s = getSelection(); s.removeAllRanges(); s.addRange(g); return true; })()`); await sleep(450); };
        await open('cw'); await soft(`!!${FOOT}`, 8000); const rest = await ev(FOOT); await choose(1, 3); const chosen = await ev(FOOT); await ev("getSelection().collapseToEnd(); true"); await sleep(450); const gone = await ev(FOOT);
        ok(`[${name}] C1 a passage chosen: the foot says how many words it is, and the page's number is back when it is let go`, !!rest && rest.n === null && chosen?.n === String(WORDS * 3) && chosen.said.includes(String(WORDS * 3)) && /chosen/i.test(chosen.said) && gone?.n === null && /\d/.test(gone.said), { rest, chosen, gone, want: WORDS * 3 });
        await ev("(() => { const row = [...document.querySelectorAll('.forward-only-editor .wz-row')].find((r) => r.textContent.trim()), t = document.createTreeWalker(row, NodeFilter.SHOW_TEXT).nextNode(), g = document.createRange(); g.setStart(t, 4); g.setEnd(t, 8); const s = getSelection(); s.removeAllRanges(); s.addRange(g); return true; })()"); await sleep(450); const one = await ev(FOOT);
        await ev("document.querySelector('.forward-only-editor').focus(); true"); await app.keyCombo('a'); await sleep(600); const all = await ev(FOOT);
        ok(`[${name}] C2 one word counts nothing; the whole Page is the Page's own count`, one?.n === null && all?.n === String(WORDS * 60), { one, all, want: WORDS * 60 });
        await ev("(() => { const s = document.querySelector('.mode-scroll'); s.scrollTop = s.scrollHeight; return true; })()"); await sleep(200); await ev("document.querySelector('.forward-only-editor').focus(); true");
        await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Home', code: 'Home', windowsVirtualKeyCode: 36, modifiers: 2, commands: ['moveToBeginningOfDocument'] }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Home', code: 'Home', windowsVirtualKeyCode: 36, modifiers: 2 }); await sleep(500);
        const top = await ev("Math.round(document.querySelector('.mode-scroll').scrollTop)");
        ok(`[${name}] C4 Ctrl + Home shows her Page from its very top`, top === 0, { top });
        await open('cw-script'); const at = await ev("(() => { const e = [...document.querySelectorAll('.wz-pagecount')].find((x) => x.getClientRects().length); return e ? { n: e.dataset.pageN, m: e.dataset.pageM, under: Math.round(e.getBoundingClientRect().top - document.querySelector('.desk-frame-scroll-cap').getBoundingClientRect().bottom) } : null; })()");
        // by hand, over two lines that are not her open one (the last): a choice that touches the open line stops at its edge today
        const two = await ev("[...document.querySelectorAll('.script-sheet .script-el')].slice(0, 2).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom].map(Math.round); })");
        const mouse = (type, x, y, held) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: held || type !== 'mouseMoved' ? 'left' : 'none', buttons: held ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
        const [x0, y0, x1, y1] = [two[0][0] + 2, two[0][2] + 8, two[1][1] - 6, two[1][3] - 6];
        await mouse('mouseMoved', x0, y0, false); await sleep(80); await mouse('mousePressed', x0, y0, true); for (let k = 1; k <= 8; k += 1) { await mouse('mouseMoved', x0 + ((x1 - x0) * k) / 8, y0 + ((y1 - y0) * k) / 8, true); await sleep(30); } await mouse('mouseReleased', x1, y1, false); await sleep(450);
        const script = await ev(FOOT); await ev("getSelection().collapseToEnd(); true"); await sleep(450); const free = await ev(FOOT);
        ok(`[${name}] C3 a screenplay: what is chosen is counted, and its page is back when it is let go`, script?.n === '13' && free?.n === null && /1/.test(free.said), { script, free });
        ok(`[${name}] C5 a screenplay's foot says the page she is on out of the script's, under its sheets`, at?.n === '1' && at.m === '1' && at.under > 0, { at });
      } catch (e) { ok(`[${name}] ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 20;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nCHOSEN-WORDS-DEC25 VERIFY: PASS (${count} checks)` : `\nCHOSEN-WORDS-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
