// TRUST (Fable, Dec 10, 12:09 am; found by TUTOR-B): a Card that carries bold or italic (textMarks, from the Guide's walk) drew its STORED text on the Board, so the
// backslashes that keep her typed "#", "[ ]" and "_" literal showed. It must draw as the same Card without bold does, plus the bold. Red first.
//
//   C1  the same words with no bold: no backslash shows (the Card as it has always drawn)
//   C2  the same words with a bold word and an italic line: they read exactly the same, no backslash
//   C3  the bold word is still bold and the italic line still italic, across the hidden backslash
//   C4  her stored text is untouched, and every character of it is still in the Card's face
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const B = String.fromCharCode(92), NL = String.fromCharCode(10);
// as the Card editor stores them when she types them
const WORDS = [`${B}#idea for the end`, `${B}[ ${B}] ring Tam`, `${B}_under${B}_ stays`, 'a bold word here'].join(NL);
const SHOWN = ['#idea for the end', '[ ] ring Tam', '_under_ stays', 'a bold word here'].join(NL);
const first = WORDS.indexOf(NL), bold = WORDS.indexOf('bold');
const AT = '2026-12-10T07:00:00.000Z';
const card = (id, x, more) => ({ id, kind: 'text', text: WORDS, x, y: 0.05, w: 0.3, h: 0.3, z: 0, ...more });
const CARDS = [card('m-plain', 0.04, {}), card('m-marked', 0.4, { textMarks: [{ start: 0, end: first, i: true }, { start: bold, end: bold + 4, b: true }] })];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoApplyRemoteBoard(${J({ id: 'm-board', text: 'Marks board', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: CARDS })}); window.wrizoFlushNow(); null`);
    await ev("location.hash = '#/page/m-board'; null");
    await app.waitFor("document.querySelectorAll('.board-canvas .board-box[data-box-id] .board-text').length >= 2 && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 });
    await sleep(1500);

    // what she sees: every character not inside a hidden mark, with the bold and italic it wears
    const face = (id) => ev(`(() => { const f = document.querySelector('.board-canvas [data-box-id="${id}"] .board-text'); if (!f) return null; const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT); let seen = '', heavy = '', slant = ''; for (let n; (n = w.nextNode());) { if (n.parentElement.closest('.md-mark-hidden')) continue; const s = getComputedStyle(n.parentElement); seen += n.textContent; if (Number(s.fontWeight) >= 600) heavy += n.textContent; if (s.fontStyle === 'italic') slant += n.textContent; } return { seen, heavy, slant, all: f.textContent }; })()`);
    const plain = await face('m-plain');
    const marked = await face('m-marked');
    ok('C1 with no bold: her words show and no backslash does', !!plain && plain.seen === SHOWN, plain && plain.seen);
    ok('C2 with a bold word and an italic line: they read exactly the same', !!marked && marked.seen === SHOWN, marked && marked.seen);
    // PARKED (VISUAL-B, Dec 26; Fable: a Card's first line, with more under it, is its head, at 600: so it is among the heavy words with her bold one). As it stood:
    //> ok('C3 the bold word is bold and the first line italic, across the hidden backslash', !!marked && marked.heavy === 'bold' && marked.slant === '#idea for the end', marked && { heavy: marked.heavy, slant: marked.slant });
    ok('C3 the bold word is bold and the first line italic, across the hidden backslash', !!marked && marked.heavy === '#idea for the endbold' && marked.slant === '#idea for the end', marked && { heavy: marked.heavy, slant: marked.slant });
    const stored = await ev("window.wrizoFlushNow(); ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'm-board') || {}).boxes || []).find((b) => b.id === 'm-marked')?.text ?? null");
    ok('C4 her stored text is untouched and all of it is in the face', stored === WORDS && !!marked && marked.all === WORDS, { stored, all: marked && marked.all });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nCARD-MARKS-LITERAL VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
