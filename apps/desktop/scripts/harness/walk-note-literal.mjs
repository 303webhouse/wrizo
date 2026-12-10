// TRUST (Fable, Dec 10, 12:57 am and 1:51 am): the Guide walk's note field is the same words as a Card, so it follows the Card editor's rules. Before this, a note holding the
// Card's hidden marks showed "\#idea", and what she typed here was stored bare, so the Board read her "# one" as a heading, "- two" as a bullet and "*three*" as italic. Red first.
//
//   N1  a note stored with the Card's hidden marks shows no backslash, her bold on its word, and opening it writes nothing
//   N2  what she types here reads as she typed it: "#", "-" and "*" stay on screen
//   N3  and is stored as the Card editor stores typed signs
//   N4  Backspace takes one character she can see, its hidden backslash with it; none is left behind
//   N5  Ctrl+Z gives them back
//   N6  typing before her bold keeps it on its word, and Ctrl+B still bolds the word she selects
//   N7  a composed (IME) word is taken and saved. (A composed SIGN is not made literal, here or in the Card editor: their shared controller; reported to Fable, Dec 10.)
//   N8  on the Board's canvas those Cards read as she typed them
// Run: node scripts/harness/walk-note-literal.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js', './guide-walk/page.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const B = String.fromCharCode(92), NL = String.fromCharCode(10);
const STORED = ['Midpoint', `${B}#idea for the end`, `${B}[ ${B}] ring Tam`].join(NL);
const RING = STORED.indexOf('ring');
const TYPED = ['# one', '- two', '*three*'].join(NL);
const TYPED_STORED = [`${B}# one`, `${B}- two`, `${B}*three${B}*`].join(NL);

// what she can read in an element: every character not inside a hidden mark, and which of them stand bold
const READ = `(el) => { if (!el) return null; let seen = '', heavy = ''; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType !== 1) { if (n.parentElement.closest('.md-mark-hidden, .md-eof-guard')) continue; seen += n.textContent; if (Number(getComputedStyle(n.parentElement).fontWeight) >= 600) heavy += n.textContent + '|'; }
    else if (n.tagName === 'BR' && n !== el.lastChild) seen += String.fromCharCode(10);
  }
  return { seen, heavy }; }`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const run = (js) => app.evalJs(`(async () => { ${js} })()`);
    await app.goto('/');
    await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.waitFor("typeof window.wrizoPatchEntry === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 20000 });
    await app.emulateDpr(1, 1536, 864);
    for (const p of PAGES) await ev(p);
    const s = await run(`return await window.__gw.setup('machina', 'The train was late.');`);
    const board = J(s.board);
    const card = (id, text, y, i, more) => ({ id, kind: 'text', x: 0.05, y, w: 0.35, h: 0.22, z: i + 1, text, seq: i, ...more });
    const CARDS = [card('gw-a', 'Opening', 0.02, 0), card('gw-b', STORED, 0.3, 1, { textMarks: [{ start: RING, end: RING + 4, b: true }] }), card('gw-c', ['Finale', `${B}#a`].join(NL), 0.6, 2)];
    await run(`window.wrizoPatchEntry(${board}, { boxes: ${J(CARDS)} }); window.wrizoFlushNow(); await window.__vi.sleep(600);`);
    const note = (id) => run(`window.wrizoFlushNow(); return window.__gw.card(${board}, ${J(id)});`);
    const field = () => ev(`(${READ})(document.querySelector('[data-walk-field]'))`);
    const step = async (id) => { await ev(`document.querySelector('[data-walk-row="${id}"]')?.click()`); await sleep(800); };
    if (!(await run('return await window.__gw.openWalk();'))) throw new Error('the walk did not open');

    await step('gw-b');
    const one = { shown: await field(), card: await note('gw-b') };
    ok('N1 a note holding the Card\'s hidden marks shows no backslash, "ring" bold, and opening it writes nothing',
      !!one.shown && one.shown.seen === ['#idea for the end', '[ ] ring Tam'].join(NL) && one.shown.heavy === 'ring|' && one.card.text === STORED, one);

    await step('gw-a');
    await app.typeKeys('# one'); await app.typeKeys(NL);
    await app.typeKeys('- two'); await app.typeKeys(NL);
    await app.typeKeys('*three*');
    await sleep(900);
    const two = { shown: await field(), card: await note('gw-a') };
    ok('N2 what she types reads as she typed it', !!two.shown && two.shown.seen === TYPED, two.shown);
    ok('N3 and is stored as the Card editor stores typed signs', two.card.text === ['Opening', TYPED_STORED].join(NL), two.card.text);

    await step('gw-c');
    const back0 = await field();
    await app.key('Backspace'); await sleep(500);
    const back1 = { shown: await field(), text: (await note('gw-c')).text };
    await app.key('Backspace'); await sleep(900);
    const back2 = { shown: await field(), text: (await note('gw-c')).text };
    ok('N4 Backspace takes one character she can see, its hidden backslash with it',
      !!back0 && back0.seen === '#a' && back1.shown.seen === '#' && back1.text === ['Finale', `${B}#`].join(NL) && back2.shown.seen === '' && back2.text === 'Finale', { back0, back1, back2 });
    await app.keyCombo('z'); await sleep(300);
    await app.keyCombo('z'); await sleep(900);
    const undone = { shown: await field(), text: (await note('gw-c')).text };
    ok('N5 Ctrl+Z gives them back', undone.shown.seen === '#a' && undone.text === ['Finale', `${B}#a`].join(NL), undone);

    await step('gw-b');
    await app.key('Home');
    await app.typeKeys('so ');
    await sleep(700);
    await run(`const f = document.querySelector('[data-walk-field]'); const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) { const at = n.textContent.indexOf('end'); if (at < 0) continue; const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + 3); f.focus(); getSelection().removeAllRanges(); getSelection().addRange(r); return; }`);
    await sleep(300);
    await app.keyCombo('b');
    await sleep(900);
    const six = { shown: await field(), card: await note('gw-b') };
    const words = (six.card.textMarks ?? []).filter((m) => m.b).map((m) => six.card.text.slice(m.start, m.end)).sort();
    ok('N6 her bold stays on its word, the selected word turns bold, and still no backslash',
      !!six.shown && six.shown.seen === ['#idea for the end', 'so [ ] ring Tam'].join(NL) && six.shown.heavy === 'end|ring|' && J(words) === J(['end', 'ring']), { shown: six.shown, words, text: six.card.text });

    await step('gw-a');
    await app.typeKeys(NL);
    await app.ime('né');
    await sleep(900);
    const seven = { shown: await field(), text: (await note('gw-a')).text };
    ok('N7 a composed word is taken and saved', !!seven.shown && seven.shown.seen === [TYPED, 'né'].join(NL) && seven.text === ['Opening', TYPED_STORED, 'né'].join(NL), seven);

    await app.key('Escape');
    await sleep(900);
    await run(`location.hash = '#/page/' + ${board}; await window.__vi3.until(() => !!document.querySelector('.board-canvas [data-box-id="gw-a"] .board-text')); await window.__vi.sleep(1500);`);
    const face = (id) => ev(`(${READ})(document.querySelector('.board-canvas [data-box-id="${id}"] .board-text'))`);
    const a = await face('gw-a'), b = await face('gw-b');
    ok('N8 on the Board\'s canvas the Cards read as she typed them',
      !!a && a.seen === ['Opening', TYPED, 'né'].join(NL) && !!b && b.seen === ['Midpoint', '#idea for the end', 'so [ ] ring Tam'].join(NL), { a: a && a.seen, b: b && b.seen });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nWALK-NOTE-LITERAL VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
