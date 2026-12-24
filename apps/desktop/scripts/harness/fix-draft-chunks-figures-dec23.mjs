// DRAFT'S CHUNKS UNDER FIGURES (Fable, Dec 23, 7:59 pm: "A chunk's edge never falls inside a figure's block; where one would, the chunk runs on to the block's end"). INK's figures draw a block's first
// row over all of its rows, so a block stays in one chunk. A Page of words with tables and charts, opened flat and in chunks of four (window.__wzChunk), so that an edge would fall inside many of them.
//
//   G1  no chunk begins inside a figure's block: at the open, and after her pause once edits have pushed edges into blocks
//   G2  the words are the same, and every line's box and every figure's drawing stand where they stand flat
//   G3  Backspace right under a figure and Delete right above one take what they take flat
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/fix-draft-chunks-figures-dec23.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 400)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const table = (n) => ['```figure:table Cargo landed ' + n, '| Port | Tons |', '| --- | --- |', '| Quay | 12 |', '| Basin | 9 |', '| Slip | 4 |', '```'].join('\n');
const chart = (n) => ['```figure:chart bars Boats ' + n, 'Jan | 41', 'Feb | 38', 'Mar | 52', 'Apr | 77', 'May | 104', '```'].join('\n');
const TEXT = Array.from({ length: 10 }, (_, i) => [`Line ${i} a, the harbour kept its own books and nobody asked why.`, `Line ${i} b.`, i % 2 ? table(i) : chart(i), `Line ${i} c, and after it the tide.`].join('\n')).join('\n');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  let seq = 0;
  const open = async (chunk) => {
    const id = `dcf-${seq += 1}`;
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 25000 });
    await ev(`window.wrizoCreateJournalPage(${J({ id, text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.__wzChunk = ${J(chunk)}; location.hash = '#/page/${id}'; null`);
    await app.waitFor("!!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 30000 });
    await sleep(1200);
    await ev(`(() => { window.__ed = () => [...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'));
      window.__point = (p) => { const ed = window.__ed(); const t = ed.textContent; const before = t.slice(0, p); const line = before.split('\\n').length - 1; const col = p - (before.lastIndexOf('\\n') + 1); const row = ed.querySelectorAll('.wz-row')[line];
        const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let n, acc = 0; while ((n = w.nextNode())) { if (col <= acc + n.data.length) return [n, col - acc]; acc += n.data.length; } return [row, row.childNodes.length]; };
      window.__put = (p) => { const ed = window.__ed(); ed.focus({ preventScroll: true }); const [n, o] = window.__point(p); getSelection().collapse(n, o); return true; }; return true; })()`);
  };
  // where the chunks begin, and whether any begins inside a block (read from the words themselves)
  const edges = () => ev(`(() => { const ed = window.__ed(); const lines = ed.textContent.split('\\n'); const inside = []; let open = false; for (const l of lines) { inside.push(open); if (l.startsWith('\`\`\`figure:')) open = true; else if (l === '\`\`\`') open = false; }
    let i = 0; const bad = []; const chunks = [...ed.querySelectorAll(':scope > .wz-chunk')]; for (const c of chunks) { if (i > 0 && inside[i]) bad.push([i, lines[i].slice(0, 30)]); i += c.querySelectorAll(':scope > .wz-row').length; }
    return { n: chunks.length, bad, rows: i, lines: lines.length, words: ed.textContent }; })()`);
  const boxes = () => ev(`(() => { const ed = window.__ed(); const o = ed.getBoundingClientRect(); const R = document.createRange(); const out = [];
    const put = (w, q) => out.push(w + ' ' + [q.left - o.left, q.top - o.top, q.width, q.height].map((v) => v.toFixed(1)).join(','));
    for (const row of ed.querySelectorAll('.wz-row')) put('row', row.getBoundingClientRect()); for (const a of ed.querySelectorAll('.md-fig-art')) put('art', a.getBoundingClientRect()); return out; })()`);
  const lineStart = (words, n) => words.split('\n').slice(0, n).reduce((s, l) => s + l.length + 1, 0);
  const key = async (k, vk) => { const p = { key: k, code: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(150); };

  const run = async (chunk) => {
    await open(chunk);
    const at = await edges();
    const b0 = await boxes();
    // Enters in the middle of the page, one at a time, each followed by her pause: every edge below is pushed down a line, into the blocks
    const steps = [];
    for (let k = 0; k < 3; k++) {
      let st = await edges();
      await ev(`window.__put(${lineStart(st.words, 2)})`);
      await app.typeKeys('\n');
      await sleep(1100);
      st = await edges();
      steps.push({ bad: st.bad, words: st.words, n: st.n });
    }
    const b1 = await boxes();
    // under the first figure and above the second
    let st = await edges();
    const lines = st.words.split('\n');
    const under = lines.findIndex((l) => l === '```') + 1;
    await ev(`window.__put(${lineStart(st.words, under)})`);
    await key('Backspace', 8);
    await sleep(900);
    const afterBack = (await edges());
    const l2 = afterBack.words.split('\n');
    const above = l2.findIndex((l, i) => i > 8 && l.startsWith('```figure:')) - 1;
    await ev(`window.__put(${lineStart(afterBack.words, above) + (l2[above]?.length ?? 0)})`);
    await key('Delete', 46);
    await sleep(900);
    const end = await edges();
    return { at, b0, b1, steps, afterBack, end };
  };

  const flat = await run(null);
  const cut = await run({ at: 6, size: 4 });
  ok(`G1 no chunk begins inside a figure's block at the open (${cut.at.n} chunks)`, cut.at.n > 8 && cut.at.bad.length === 0 && flat.at.n === 0, cut.at.bad.slice(0, 4));
  ok('G1 nor after her pause, once edits have pushed the edges into the blocks', cut.steps.every((s) => s.bad.length === 0) && cut.end.bad.length === 0 && cut.afterBack.bad.length === 0, cut.steps.map((s) => s.bad.slice(0, 2)));
  const firstDiff = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return { i, flat: a[i], chunked: b[i] }; return null; };
  ok('G2 every row and every figure\'s drawing stand where they stand flat, at the open and after the edits', !firstDiff(flat.b0, cut.b0) && !firstDiff(flat.b1, cut.b1) && flat.b0.some((x) => x.startsWith('art')), firstDiff(flat.b0, cut.b0) ?? firstDiff(flat.b1, cut.b1));
  ok('G2 the words are the same after every edit', flat.steps.every((s, i) => s.words === cut.steps[i].words) && flat.at.words === cut.at.words, flat.steps.map((s, i) => s.words === cut.steps[i].words));
  ok('G3 Backspace under a figure and Delete above one take what they take flat', flat.afterBack.words === cut.afterBack.words && flat.end.words === cut.end.words && flat.afterBack.words !== flat.steps.at(-1).words, { back: flat.afterBack.words === cut.afterBack.words, del: flat.end.words === cut.end.words });
  ok('G4 the chunks hold every row', cut.end.rows === cut.end.lines && cut.at.rows === cut.at.lines, [cut.at.rows, cut.at.lines, cut.end.rows, cut.end.lines]);
});

const failed = checks.filter((c) => !c.pass);
console.log(`\nFIX-DRAFT-CHUNKS-FIGURES VERIFY: ${failed.length ? `FAIL — ${failed.length}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
if (failed.length) process.exitCode = 1;
