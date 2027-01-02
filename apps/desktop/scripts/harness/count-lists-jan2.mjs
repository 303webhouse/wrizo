// A LIST, A QUOTATION AND A TAB STAND AS FAR IN UNDER THE COUNT AS IN THE FILE (Fable, Jan 2, 2027). The page count and the marks where her pages break are laid in a hidden copy of her words, in the file's face, size and line.
// A bullet stood in by 1.4 of her letters there and by half an inch in the file, so a listed paragraph held more words a line under the count, and a page of a Report ended two words away from the PDF's (found at 12 points the day new
// Pages began to print at 12). Each paragraph's lines in the copy are held against the same paragraph's lines in the PDF, word for word where a line begins.
//   CL1 a Page at its born size (its file is set in 12), CL2 a Page she set in 15: every line of eight kinds of paragraph begins at the same word in both
//   M1  the copy with the old insets fails CL1
// Run: node scripts/harness/count-lists-jan2.mjs   (or the hosted runners)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify, EXPECTED = 3, N = String.fromCharCode(10), TAB = String.fromCharCode(9);
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 1500)}`}`); };

const WORDS = 'the harbour lamp was counted twice before anyone on the wall had thought to ask whose hand had lit it and by the time the tide turned over the stones and the boats came round the keeper had written down every name but one'.split(' ');
const long = (first, n, skip) => [first, ...Array.from({ length: n }, (_, i) => WORDS[(i * 5 + skip) % WORDS.length])].join(' ') + '.';
const KINDS = [['Plain', ''], ['Bullet', '- '], ['Nested', `${TAB}- `], ['Counted', '#. '], ['Lettered', `${TAB}#. `], ['Quoted', '> '], ['Blocked', '>| '], ['Tabbed', TAB]];
const TEXT = KINDS.map(([name, lead], i) => lead + long(name, 84, i * 3)).join(N + N);

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 45000 });
    await ev(`(() => { const W = window, base = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
      for (const [id, own] of [['cl-born', { size: 14, born: 14 }], ['cl-hers', { size: 15 }]]) { W.wrizoCreateJournalPage({ id, text: ${J(TEXT)}, createdAt: '2026-12-25T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoPatchEntry(id, { pageSettings: { ...base, ...own } }); }
      localStorage.setItem('wrizo-mode-page-cl-born', 'drafting'); localStorage.setItem('wrizo-mode-page-cl-hers', 'drafting'); return W.wrizoFlushNow(); })()`);

    // where each line begins, paragraph by paragraph, in the hidden copy: the word whose top is lower than the word's before it
    const inCopy = (old = false) => ev(`(() => { const root = [...document.querySelectorAll('body > .wz-letter-measure')].find((r) => (r.textContent || '').includes('Plain')); if (!root) return null;
      const was = root.style.contentVisibility; root.style.contentVisibility = 'visible';
      const host = root.querySelector('.forward-only-editor') || root, kept = host.style.getPropertyValue('--wz-in'); if (${old}) host.style.removeProperty('--wz-in');
      const out = {}; for (const row of root.querySelectorAll('.wz-row')) { const text = row.textContent, at = ${J(KINDS.map(([n]) => n))}.find((n) => text.includes(n + ' ')); if (!at) continue;
        const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT), R = document.createRange(), starts = []; let top = null, t;
        while ((t = walk.nextNode())) for (const m of t.data.matchAll(/[A-Za-z]+/g)) { R.setStart(t, m.index); R.setEnd(t, m.index + 1); const r = [...R.getClientRects()].find((q) => q.height >= 4); if (!r) continue; if (top === null || r.top > top + 3) { starts.push(m[0]); top = r.top; } }
        out[at] = starts; }
      if (${old}) host.style.setProperty('--wz-in', kept); root.style.contentVisibility = was; return out; })()`);
    // the same in the PDF, as the Export window draws its pages
    const W = '.wz-export';
    const inFile = async () => {
      await app.keyCombo('e', { shift: true });
      if (!(await until(`!!document.querySelector('${W} [data-export-way="pdf"] .wz-export-pick')`, 'the window', 20000))) return null;
      await sleep(1200);
      for (let k = 0; k < 4 && !(await ev(`!!document.querySelector('${W} [data-export-sheet="pdf"] text')`)); k += 1) { await ev(`document.querySelector('${W} [data-export-way="pdf"] .wz-export-pick')?.click(); null`); await until(`!!document.querySelector('${W} [data-export-sheet="pdf"] text')`, 'the pages', 8000); }
      const rows = [];
      for (let i = 0; i < 20; i += 1) {
        const p = await ev(`(() => { const s = document.querySelector('${W} [data-export-sheet="pdf"]'); if (!s) return null;
          const runs = [...s.querySelectorAll('text')].map((t) => ({ x: Number(t.getAttribute('x')), y: Number(t.getAttribute('y')), s: t.textContent })).sort((a, b) => a.y - b.y || a.x - b.x), lines = [];
          for (const r of runs) { const l = lines[lines.length - 1]; if (l && r.y - l.y < 7) l.s += ' ' + r.s; else lines.push({ y: r.y, s: r.s }); }
          return { lines: lines.map((l) => l.s), pager: document.querySelector('${W} [data-export-pager] span')?.textContent ?? '' }; })()`);
        if (!p) break;
        rows.push(...p.lines);
        const n = /(\d+)\D+(\d+)/.exec(p.pager); if (!n || Number(n[1]) >= Number(n[2])) break;
        await ev(`document.querySelector('${W} [data-export-pager] button:last-of-type')?.click(); null`); await sleep(500);
      }
      for (let k = 0; k < 3 && await ev(`!!document.querySelector('${W}')`); k += 1) { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(700); }
      const out = {}; let now = null;
      for (const l of rows) { const words = l.replace(/^[^A-Za-z]*(?:[a-z1-9]{1,3}[.)]\s+)?/, '').match(/[A-Za-z]+/g) ?? []; if (!words.length) continue; const kind = KINDS.map(([n]) => n).find((n) => words.includes(n)); if (kind) { now = kind; out[now] = [kind]; } else if (now) out[now].push(words[0]); }
      return out;
    };
    const open = async (id) => {
      await ev(`location.hash = '#/page/${id}'; null`);
      await until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')`, id, 60000);
      await until(`!!window.wrizoPageBreaks && window.wrizoPageBreaks().id === ${J(id)} && window.wrizoPageBreaks().total >= 2`, `the count of ${id}`, 60000); await sleep(2500);
    };
    const apart = (a, b) => KINDS.map(([n]) => n).filter((n) => J(a?.[n]) !== J(b?.[n]) || (a?.[n]?.length ?? 0) < 4);

    await ev("history.replaceState(null, '', '/?reorg=1#/page/cl-born'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-reorg-rail')", { label: 'her desk', timeout: 45000 }); await sleep(1500);
    await open('cl-born');
    const copy = await inCopy(), old = await inCopy(true), file = await inFile(), off = apart(copy, file);
    ok('CL1 a Page at its born size: every line of eight kinds of paragraph begins at the same word under the count and in the PDF', !!copy && !!file && off.length === 0, { off, copy: off.map((n) => [n, copy?.[n]]), file: off.map((n) => [n, file?.[n]]) });
    const was = apart(old, file);
    ok('M1 the copy with the old insets fails CL1 (the lists, the quotation, the block and the tab)', ['Bullet', 'Nested', 'Counted', 'Quoted', 'Blocked', 'Tabbed'].filter((n) => was.includes(n)).length >= 5, { was });
    await open('cl-hers');
    const copy2 = await inCopy(), file2 = await inFile(), off2 = apart(copy2, file2);
    ok('CL2 a Page she set in 15: the same', !!copy2 && !!file2 && off2.length === 0, { off2, copy: off2.map((n) => [n, copy2?.[n]]), file: off2.map((n) => [n, file2?.[n]]) });
  });
} catch (e) { ok('the run ended', false, String(e?.stack ?? e).slice(0, 500)); }
console.log(`COUNT-LISTS-JAN2 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
