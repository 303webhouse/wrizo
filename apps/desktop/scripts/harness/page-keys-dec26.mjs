// PAGE DOWN AND PAGE UP TAKE HER CARET ALONG (Fable, Dec 26). On a page with empty lines between its paragraphs the browser turned the view and left her caret in the first empty line: what she typed next went in there, screens above what
// she was reading. store/rowsVertical.ts rowsPageKey.
//   PK1  Page Down three times: each time her caret is in the window, at about the same height, on a later line
//   PK2  a letter typed there goes in there, and the view does not jump
//   PK3  Page Down at the end goes to the last line; Page Up as often comes back to the first
//   PK4  Shift + Page Down takes what lies between
//   PK5  the same in a list, and on a long page whose rows stand in chunks
//   PK6  in Free Write, Ctrl + End from the top: her last line is in the window before she types a letter (components/useTypewriterFade.ts)
// Run: node scripts/harness/page-keys-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 900)}`}`); };
const SAID = 'The water had been in the kitchen before it was in the street, and nobody said so out loud until the ninth day of it.';
const PROSE = Array.from({ length: 25 }, (_, i) => `Paragraph ${i + 1}. ${SAID}`).join('\n\n');
const LIST = Array.from({ length: 120 }, (_, i) => (i % 7 === 6 ? '' : `- item number ${i}`)).join('\n');
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = async (e, label, timeout = 20000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    const press = async (key, vk, modifiers = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await sleep(220); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 'the seams', 30000);
    let n = 0;
    const page = async (text, chunk = null, mode = 'drafting') => {
      const id = `pk-${n += 1}`;
      await ev(`(() => { const W = window; W.__wzChunk = ${J(chunk)}; W.wrizoTheme.set('machina'); W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(text)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); W.wrizoFlushNow(); location.hash = '#/page/${id}'; return true; })()`);
      await until(`(document.querySelector('.forward-only-editor')?.textContent ?? '').startsWith(${J(text.slice(0, 10))})`, id); await sleep(1100);
      await ev("document.querySelector('.forward-only-editor').focus(); null"); await press('Home', 36, 2); await sleep(200);
    };
    const AT = "(() => { const e = document.querySelector('.forward-only-editor'), s = getSelection(); if (!s.rangeCount || !e.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(e); r.setEnd(s.focusNode, s.focusOffset); const line = r.toString().replace(/\\u200b/g, '').split('\\n').length - 1; const row = [...e.querySelectorAll('.wz-row')][line].getBoundingClientRect(), g = document.createRange(); g.setStart(s.focusNode, s.focusOffset); g.collapse(true); const c = [...g.getClientRects()].find((q) => q.height > 0); let sc = e; while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement; return { line, y: Math.round(c ? c.top : row.top), view: Math.round(sc ? sc.scrollTop : -1), h: innerHeight, chosen: s.toString().length }; })()";
    const inView = (a) => !!a && a.y > 40 && a.y < a.h - 20;
    const turns = async (times, key, vk, mod = 0) => { const out = [await ev(AT)]; for (let i = 0; i < times; i += 1) { await press(key, vk, mod); out.push(await ev(AT)); } return out; };
    const along = (list) => list.every(inView) && list.every((a, i) => i === 0 || (a.line > list[i - 1].line && Math.abs(a.y - list[i - 1].y) <= 60));

    await page(PROSE);
    const three = await turns(3, 'PageDown', 34);
    ok('PK1 her caret comes along with every Page Down, at about the same height', along(three.slice(0, 3)) && inView(three[3]) && three[3].line > three[2].line, three.map((a) => [a?.line, a?.y, a?.view]));
    await app.typeKeys('Q'); await sleep(500); const typed = await ev(AT);
    const where = await ev("document.querySelector('.forward-only-editor').innerText.split('\\n').findIndex((l) => l.includes('Q'))");
    ok('PK2 a letter typed there goes in there, and the view does not jump', where === three[3].line && Math.abs(typed.view - three[3].view) <= 40 && inView(typed), { where, typed, was: three[3] });
    const down = await turns(4, 'PageDown', 34), last = PROSE.split('\n').length - 1, up = await turns(6, 'PageUp', 33);
    ok('PK3 Page Down at the end is on the last line, Page Up comes back to the first', down[4]?.line === last && up[6]?.line === 0 && up.every(inView), { down: down.map((a) => a?.line), up: up.map((a) => a?.line), last });
    await page(PROSE); const chosen = await turns(2, 'PageDown', 34, 8);
    ok('PK4 Shift + Page Down takes what lies between', chosen[1].chosen > 300 && chosen[2].chosen > chosen[1].chosen + 300, chosen.map((a) => [a?.line, a?.chosen]));
    await page(LIST); const list = await turns(3, 'PageDown', 34); await page(LIST, { at: 20, size: 8 }); const long = await turns(3, 'PageDown', 34);
    ok('PK5 the same in a list, and on a long page whose rows stand in chunks', along(list) && along(long), { list: list.map((a) => [a?.line, a?.y]), long: long.map((a) => [a?.line, a?.y]) });
    await page(PROSE, null, 'journal'); await press('PageDown', 34); await press('Home', 36, 2); await press('End', 35, 2); await sleep(500);
    const end = await ev("(() => { const e = document.querySelector('.forward-only-editor'), s = getSelection(); if (!s.rangeCount || !e.contains(s.focusNode)) return null; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) if (n.data.replace(/\\u200b/g, '').trim()) last = n; const g = document.createRange(); g.setStart(last, last.data.length - 1); g.setEnd(last, last.data.length); const r = g.getBoundingClientRect(), box = e.closest('.mode-page').parentElement.getBoundingClientRect(); return { top: Math.round(r.top), foot: Math.round(r.bottom), h: innerHeight, at: s.focusNode === last || last.parentElement.contains(s.focusNode) || s.focusNode.contains(last), caption: last.data.slice(-20) }; })()");
    ok('PK6 in Free Write, Ctrl + End shows her last line before she types', !!end && end.top > 40 && end.foot < end.h - 20, end);
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`PAGE-KEYS-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
