// A DRAG THAT BEGINS IN THE MARGIN KEEPS WHAT IT CHOSE (Fable; Nick, Dec 30, 10:56 pm: "Highlighting from left to right across a block of text doesn't hold the highlight, at least not in any configuration I could replicate (i.e. letting the cursor off over either a partial word or in between words, etc.)").
// A hand begins beside the words, and one pixel off the column was enough: the click at the end of the drag put her caret at the nearest spot, and all she had chosen was gone (components/ModeStage.tsx, onPaperPress). In all four looks, in Draft and in Revise:
//   D1  from three pixels off the column, and from the middle of the margin, to the right, let go in the middle of a word: it is still chosen a moment after. Her caret stands at that line's first letter before she begins (the browser took such a press for one on what is chosen, and the first drag chose nothing)
//   D2  the same down four lines
//   D3  from the right margin to the left, and from over her first line down
//   D4  what she chose can be used: Ctrl + B makes it bold
//   D5  a press in the margin that does not move is still the caret's: it goes to that line, and nothing is chosen
// Run: node scripts/harness/drag-from-margin-dec30.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const LOOKS = [['machina', 'Machina', 1366, 768], ['plateau', 'Arbor', 1536, 864], ['flux', 'Flux', 1366, 768], ['nomad', 'Nomad', 2048, 1152]];
const PARA = 'Testing out the margin. It seems fine so far, but the text may be starting too far down the screen, and a hand that wants all of it begins beside it, where nothing stands, and comes across to the right until it has what it came for.';
const ROWS = `(() => { const out = []; for (const r of document.querySelectorAll('.mode-page .forward-only-editor .wz-row')) { if (!r.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(r); for (const q of g.getClientRects()) if (q.width > 60 && q.top > 60 && q.bottom < innerHeight - 40 && !out.some((o) => Math.abs(o[1] - q.top) < 4)) out.push([Math.round(q.left), Math.round(q.top), Math.round(q.right), Math.round(q.bottom)]); } return out; })()`;
const CHOSEN = "(() => { const s = getSelection(); return { n: s.toString().length, first: s.toString().slice(0, 12), flat: s.isCollapsed }; })()";
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const drag = async (a, z) => { await app.mouseMove(a[0] - 5, a[1] - 2); await sleep(60); await app.mouseMove(...a); await sleep(60); await app.mouseDown(...a); await sleep(40); for (let i = 1; i <= 10; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(a[0] + ((z[0] - a[0]) * i) / 10), y: Math.round(a[1] + ((z[1] - a[1]) * i) / 10), button: 'left', buttons: 1 }); await sleep(16); } const held = await ev(CHOSEN); await app.mouseUp(...z); await sleep(420); return { held: held.n, ...(await ev(CHOSEN)) }; };
    for (const [theme, name, W, H] of LOOKS) {
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-dm', 'drafting'); true`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`window.wrizoCreateJournalPage({ id: 'dm', text: ${J([PARA, PARA, PARA].join('\n\n'))}, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'manuscript' }); window.wrizoFlushNow(); true`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 }); await ev("location.hash = '#/page/dm'; true");
      await app.waitFor("!!document.querySelector('.mode-page .forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", { label: 'her Page', timeout: 20000 }); await sleep(1800);
      for (const mode of ['draft', 'revise']) {
        const tag = `[${name}, ${mode}]`; await ev(`document.querySelector('.desk-mode-tab[data-mode-key="${mode}"]').click(); true`); await sleep(2600);
        const r = await ev(ROWS), a = r[0], z = r[Math.min(3, r.length - 1)], mid = (l) => Math.round((l[1] + l[3]) / 2), rest = async () => { await app.mouseMove(z[0] + 200, mid(z)); await app.mouseDown(z[0] + 200, mid(z)); await app.mouseUp(z[0] + 200, mid(z)); await sleep(250); };
        const got = []; for (const off of [3, 44]) { await app.mouseMove(a[0] + 2, mid(a)); await app.mouseDown(a[0] + 2, mid(a)); await app.mouseUp(a[0] + 2, mid(a)); await sleep(700); got.push(await drag([a[0] - off, mid(a)], [a[0] + 283, mid(a)])); await rest(); }
        ok(`${tag} D1 a drag that begins in the margin, three pixels off her words or in its middle, keeps what it chose`, got.every((s) => s.held > 15 && s.n === s.held && s.first.startsWith('Testing out')), got);
        const down = await drag([a[0] - 30, mid(a)], [z[0] + 260, mid(z)]); await rest();
        ok(`${tag} D2 the same down four lines`, down.held > 60 && down.n === down.held, down);
        const left = await drag([a[2] + 36, mid(a)], [a[0] + 120, mid(a)]); await rest(); const over = await drag([a[0] + 90, a[1] - 9], [z[0] + 260, mid(z)]); await rest();
        ok(`${tag} D3 from the right margin to the left, and from over her first line down`, left.held > 15 && left.n === left.held && over.held > 60 && over.n === over.held, { left, over });
        if (mode === 'draft') { const s = await drag([a[0] - 30, mid(a)], [a[0] + 283, mid(a)]); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'b', code: 'KeyB', windowsVirtualKeyCode: 66, nativeVirtualKeyCode: 66, modifiers: 2 }); await sleep(500); const bold = await ev("[...document.querySelectorAll('.mode-page .forward-only-editor .md-bold')].some((e) => e.textContent.length > 12)"); ok(`${tag} D4 what she chose can be used: Ctrl + B makes it bold`, s.n > 15 && bold, { s, bold }); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, nativeVirtualKeyCode: 90, modifiers: 2 }); await sleep(400); await rest(); }
        await app.mouseMove(a[0] - 34, mid(a)); await sleep(60); await app.mouseDown(a[0] - 34, mid(a)); await app.mouseUp(a[0] - 34, mid(a)); await sleep(350);
        const caret = await ev("(() => { const s = getSelection(), ed = document.querySelector('.mode-page .forward-only-editor'); if (!s.rangeCount || !ed.contains(s.anchorNode)) return null; const g = document.createRange(); g.selectNodeContents(ed); g.setEnd(s.anchorNode, s.anchorOffset); return { flat: s.isCollapsed, at: g.toString().length }; })()");
        ok(`${tag} D5 a press in the margin that does not move is still the caret's: at the start of that line, and nothing chosen`, !!caret && caret.flat && caret.at <= 3, caret);
      }
    }
  });
} catch (e) { fails += 1; console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`); }
const EXPECTED = 36, pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nDRAG-FROM-MARGIN VERIFY: PASS (${count} checks)` : `\nDRAG-FROM-MARGIN VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
