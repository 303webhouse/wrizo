// UP AND DOWN IN A LIST (Fable, Dec 26). The words of a list, a quote or a centered line stand in a box of their own inside their row; coming out of it the browser found no line beside it, and one press of Up in a list threw her
// caret to the top of the whole Page, Down to its end. store/rowsVertical.ts takes those steps now.
//   AL1  Up from the last line and Down from the first visit every line once: bullets, numbers, a level in, quotes, centered, right, headings, lines that begin in bold or in a typed mark
//   AL2  a bullet that turns over is passed line by line on the screen
//   AL3  the column is kept through a short bullet and back
//   AL4  Shift + Up takes one line more each time, out of a list too
//   AL5  a long page (its rows in chunks): the same
// Run: node scripts/harness/arrows-in-lists-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 5;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 1100)}`}`); };
const F = 'First line here\n', L = '\nLast line here', LONG = 'A line that is long enough to turn over on her page, because it goes on about the harbor, the wall, the nine days of rain and the boat that left on time when nothing else in the town did.';
const PAGES = { bullets: `${F}- one item\n- two item\n- three item${L}`, numbers: `${F}#. one item\n#. two item\n#. three item${L}`, inner: `${F}- one item\n\t- two item\n\t\t- three item${L}`, quotes: `${F}> one said\n> two said\n> three said${L}`,
  centered: `${F}>< A Title\n>< by\n>< Her Name${L}`, right: `${F}>> 14 Quay Street\n>> The Harbor\n>> May${L}`, headings: `${F}# Head one\n>< ## Head two\n## Head three${L}`, bold: `${F}**bold** words\n- **bold** item\n\\*typed star${L}` };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = async (e, label, timeout = 20000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 'the seams', 30000);
    let n = 0;
    const page = async (text, chunk = null) => {
      const id = `al-${n += 1}`;
      await ev(`(() => { const W = window; W.__wzChunk = ${J(chunk)}; W.wrizoTheme.set('machina'); W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(text)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); W.wrizoFlushNow(); location.hash = '#/page/${id}'; return true; })()`);
      await until(`(document.querySelector('.forward-only-editor')?.textContent ?? '').startsWith(${J(text.slice(0, 12))})`, id); await sleep(900);
      await ev("document.querySelector('.forward-only-editor').focus(); null"); await sleep(120);
    };
    // which of her lines the caret is on, how far into it, and how high it stands on the screen
    const AT = "(() => { const e = document.querySelector('.forward-only-editor'), s = getSelection(); if (!s.rangeCount || !e.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(e); r.setEnd(s.focusNode, s.focusOffset); const t = r.toString().replace(/\\u200b/g, ''); const line = t.split('\\n').length - 1, col = t.length - t.lastIndexOf('\\n') - 1; let n = s.focusNode, o = s.focusOffset; const g = document.createRange(); let y = null; if (n.nodeType === 3 && o < n.data.length && n.data[o] !== '\\n') { g.setStart(n, o); g.setEnd(n, o + 1); y = g.getClientRects()[0]?.top; } if (y == null) { g.setStart(n, o); g.collapse(true); y = g.getClientRects()[0]?.top; } return { line, col, y: y == null ? null : Math.round(y), chosen: s.toString().length }; })()";
    const ctrl = async (key, vk) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: vk, modifiers: 2 }); await sleep(150); };
    const run = async (key, times, shift = false) => { const out = [await ev(AT)]; for (let i = 0; i < times; i += 1) { await app.key(key, { shift }); await sleep(70); out.push(await ev(AT)); } return out; };
    const wrong = [];
    for (const [name, text] of Object.entries(PAGES)) {
      const last = text.split('\n').length - 1;
      await page(text);
      await ctrl('End', 35); const up = (await run('ArrowUp', last)).map((a) => a?.line);
      await ctrl('Home', 36); const down = (await run('ArrowDown', last)).map((a) => a?.line);
      const want = Array.from({ length: last + 1 }, (_, i) => i);
      if (J(up) !== J([...want].reverse()) || J(down) !== J(want)) wrong.push([name, up, down]);
    }
    ok('AL1 Up and Down visit every line once, in every kind of line', !wrong.length, { wrong });

    await page(`${F}- ${LONG}\n- short\n- ${LONG}${L}`);
    await ctrl('End', 35); const over = await run('ArrowUp', 9), ys = over.map((a) => a.y), steps = ys.slice(1).map((y, i) => ys[i] - y);
    await ctrl('Home', 36); const under = await run('ArrowDown', 9), yd = under.map((a) => a.y), falls = yd.slice(1).map((y, i) => y - yd[i]);
    const even = (list) => { const live = list.filter((d) => d !== 0); return live.length >= 5 && live.every((d) => d > 8 && d < 40); };   // (the first step up starts at the very end of her words, whose height is read from the line under it)
    ok('AL2 a bullet that turns over is passed line by line on the screen', even(steps.slice(1)) && even(falls), { steps, falls });

    await page(`${LONG.slice(0, 80)}\n- ab\n- cd\n${LONG.slice(0, 80)}`);
    await ctrl('Home', 36); for (let i = 0; i < 40; i += 1) await app.key('ArrowRight'); await sleep(150);
    const there = await run('ArrowDown', 3), back = await run('ArrowUp', 3);
    ok('AL3 the column is kept through two short bullets and back', there[3].line === 3 && Math.abs(there[3].col - 40) <= 1 && back[3].line === 0 && Math.abs(back[3].col - 40) <= 1, { there: there.map((a) => [a.line, a.col]), back: back.map((a) => [a.line, a.col]) });

    await page(PAGES.bullets);
    await ctrl('End', 35); const more = await run('ArrowUp', 4, true);
    ok('AL4 Shift + Up takes one line more each time', J(more.map((a) => a.line)) === '[4,3,2,1,0]' && more.every((a, i) => i === 0 || a.chosen > more[i - 1].chosen), more.map((a) => [a.line, a.chosen]));

    const many = Array.from({ length: 40 }, (_, i) => (i % 5 === 4 ? `Words between ${i}` : `- item number ${i}`)).join('\n');
    await page(many, { at: 20, size: 8 });
    const chunks = await ev("document.querySelectorAll('.forward-only-editor .wz-chunk').length");
    await ctrl('End', 35); const far = (await run('ArrowUp', 39)).map((a) => a?.line); await ctrl('Home', 36); const deep = (await run('ArrowDown', 39)).map((a) => a?.line);
    const all = Array.from({ length: 40 }, (_, i) => i);
    ok('AL5 on a long page, its rows in chunks, the same', chunks > 1 && J(far) === J([...all].reverse()) && J(deep) === J(all), { chunks, far, deep });
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`ARROWS-IN-LISTS-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
