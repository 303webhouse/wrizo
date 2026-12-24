// TRUST, Dec 22 (Fable, 6:45 pm: the first half of Cite's page trial): a footnote's mark is DRAWN as a small raised number, counted as it will print (an endnote's as i, ii, iii), its note line begins
// with the same number, and the real characters stay in her words. One step for the arrows; one Backspace takes the whole mark and one Undo brings it back; copy gives the characters; the page does not move.
// Draft, Free Write; the words stored are never changed by drawing. Run (from apps/desktop): node scripts/harness/notes-raised-dec22.mjs   (a box turn, or GitHub Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const EXPECTED = 30;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass ? '' : ' | ' + checks[checks.length - 1].detail.slice(0, 300))); }; // eslint-disable-line no-console
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const ONE = 'The ledgers do.[^1] The working one runs from the landing.[^e1]\nA plain line with no mark at all.\n\n[^1]: Two skippers gave the date.\n[^e1]: The book was rebound.';
const TWO = 'Three books survive.[^1] Two agree.[^2]\n\n[^1]: Tonnage is in the old measure.\n[^2]: The first leaf is gone.';
// what stands around the caret, in the editor's own characters
// many marks after words of many lengths, with and without a full stop, so that line ends fall everywhere among them
const WRAP = Array.from({ length: 300 }, (_, i) => ['a', 'bb', 'ccc', 'dddd', 'eeeee', 'ffffff', 'ggggggg'][i % 7] + (i % 3 ? '' : '.') + '[^1]' + (i % 4 === 1 ? ',' : i % 4 === 2 ? 'x' : '')).join(' ') + '\n\n[^1]: A note.';
// labels that do not match what will print, so a copy that draws her labels is caught
const OUT = 'One.[^7] Two.[^4] Three.[^e3]\n\n[^7]: The first.\n[^4]: The second.\n[^e3]: The third.';
const AT = "(() => { const ed = document.querySelector('.forward-only-editor'); const s = getSelection(); if (!ed || !s.rangeCount || !ed.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.focusNode, s.focusOffset); return r.toString().length; })()";
// each drawn mark: its stored characters, what is drawn, whether the characters are invisible
// the writer's page, not the hidden copy that counts its pages
const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
const DRAWN = "[...document.querySelectorAll('.forward-only-editor .md-fn')].filter((m) => !m.closest('.wz-letter-measure')).map((m) => { const n = m.querySelector('.md-fn-n'); return { chars: m.textContent, def: m.classList.contains('md-fn-def'), shows: n ? getComputedStyle(n, '::before').content.replace(/[\"\\s\\u2060]/g, '') : null, hidden: [...m.querySelectorAll('.md-mark-hidden')].every((h) => getComputedStyle(h).fontSize === '0px') }; })";
const PAGE = "(() => ['.mode-pagecol', '.forward-only-editor'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width].map((v) => Math.round(v)).join(','); }).join(' | '))()";

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* between screens */ } await sleep(100); } return false; };
    // the page saves her words a moment after a change: wait for the expected words (up to 6 s), or, where nothing should change, wait long enough that a change would show
    const read = async (id) => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).text ?? null)`); };
    const stored = async (id, expect) => { if (expect === undefined) { await sleep(3000); return read(id); } for (let i = 0; i < 24; i += 1) { const v = await read(id); if (v === expect) return v; await sleep(250); } return read(id); };
    const caretTo = (n) => js(`(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let at = 0, t; while ((t = w.nextNode())) { if (at + t.data.length >= ${n}) { const r = document.createRange(); r.setStart(t, ${n} - at); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } at += t.data.length; } return false; })()`);

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const d = window.wrizoCreateDrawer('Harbour Work'); const p = window.wrizoCreateBinder('Two Calendars', 'book', d.id);
      const page = (id, text, n) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + n + '.000Z', source: 'page', origin: 'project', projectId: p.id, pageType: 'manuscript' });
      page('fr-1', ${J(ONE)}, 0); page('fr-2', ${J(TWO)}, 1);
      window.wrizoPatchEntry('fr-1', { orderIndex: 0 }); window.wrizoPatchEntry('fr-2', { orderIndex: 1 });
      const q = window.wrizoCreateBinder('Line Ends', 'book', d.id);
      window.wrizoCreateJournalPage({ id: 'fr-3', text: ${J(WRAP)}, createdAt: '2026-04-01T00:00:02.000Z', source: 'page', origin: 'project', projectId: q.id, pageType: 'manuscript' });
      localStorage.setItem('wrizo-mode-page-fr-3', 'drafting');
      const o = window.wrizoCreateBinder('Out Of Step', 'book', d.id);
      window.wrizoCreateJournalPage({ id: 'fr-4', text: ${J(OUT)}, createdAt: '2026-04-01T00:00:03.000Z', source: 'page', origin: 'project', projectId: o.id, pageType: 'manuscript' });
      localStorage.setItem('wrizo-mode-page-fr-4', 'drafting');
      const tip = window.wrizoCreateBinder('At The Tip', 'book', d.id);
      window.wrizoCreateJournalPage({ id: 'fr-5', text: 'The end.[^1]', createdAt: '2026-04-01T00:00:04.000Z', source: 'page', origin: 'project', projectId: tip.id, pageType: 'manuscript' });
      localStorage.setItem('wrizo-mode-page-fr-5', 'journal');
      localStorage.setItem('wrizo-mode-page-fr-1', 'drafting'); localStorage.setItem('wrizo-mode-page-fr-2', 'drafting'); window.wrizoFlushNow(); return true; })()`);
    const open = async (id) => {
      await js(`location.hash = '#/page/${id}'; null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 });
      await sleep(900);
    };

    await open('fr-1');
    const d = await js(DRAWN);
    ok('R1 a footnote\'s mark is drawn as its number, its characters kept and unseen', d.some((m) => m.chars === '[^1]' && !m.def && m.shows === '1' && m.hidden), d);
    ok('R2 an endnote\'s mark is drawn as i', d.some((m) => m.chars === '[^e1]' && !m.def && m.shows === 'i' && m.hidden), d);
    ok('R3 each note line begins with the same number in place of its mark', d.some((m) => m.def && m.chars.startsWith('[^1]') && m.shows === '1') && d.some((m) => m.def && m.chars.startsWith('[^e1]') && m.shows === 'i'), d);
    ok('R4 the characters are still her words: the editor reads what is stored', (await js("document.querySelector('.forward-only-editor').innerText.replace(/\\u200b/g, '').replace(/\\n$/, '')")) === ONE && (await stored('fr-1', ONE)) === ONE, await js("document.querySelector('.forward-only-editor').innerText"));
    const heights = await js("(() => { const r = [...document.querySelectorAll('.forward-only-editor .wz-row, .forward-only-editor > div')].slice(0, 2).map((e) => Math.round(e.getBoundingClientRect().height)); return r; })()");
    ok('R5 a raised number does not make its line taller than a plain one', heights.length === 2 && Math.abs(heights[0] - heights[1]) <= 1, heights);

    const start = ONE.indexOf('[^1]'), end = start + 4;
    await caretTo(start); await app.key('ArrowRight');
    ok('R6 one Arrow Right steps over the whole mark', (await js(AT)) === end, [await js(AT), end]);
    await app.key('ArrowLeft');
    ok('R7 one Arrow Left steps back over it', (await js(AT)) === start, [await js(AT), start]);
    const pageBefore = await js(PAGE);
    await caretTo(end); await app.key('Backspace'); await sleep(300);
    const gone = await stored('fr-1', ONE.replace('[^1] ', ' '));
    ok('R8 one Backspace takes the whole mark, and only it', gone === ONE.replace('[^1] ', ' '), gone);
    await app.keyCombo('z'); await sleep(400);
    const back = await stored('fr-1', ONE);
    ok('R9 one Undo brings it back whole', back === ONE && gone !== ONE, back);
    await caretTo(start); await app.key('Delete'); await sleep(300);
    const del = await stored('fr-1', ONE.replace('[^1] ', ' '));
    ok('R10 Delete from before it takes the whole mark', del === ONE.replace('[^1] ', ' '), del);
    await app.keyCombo('z'); await stored('fr-1', ONE);
    await caretTo(end); await app.type('X'); await sleep(300);
    const typed = await stored('fr-1', ONE.replace('[^1]', '[^1]X'));
    ok('R11 typing just after it lands after the whole mark', typed === ONE.replace('[^1]', '[^1]X'), typed);
    await app.keyCombo('z'); await stored('fr-1', ONE);
    const noteAt = ONE.indexOf('Two skippers');
    await caretTo(noteAt); await app.key('Backspace'); await sleep(300);
    const kept = await stored('fr-1');
    ok('R12 Backspace at the start of a note\'s words leaves its number alone', kept === ONE, kept);
    ok('R13 the page has not moved', (await js(PAGE)) === pageBefore, `${pageBefore} -> ${await js(PAGE)}`);
    const copied = await js(`(() => { const ed = document.querySelector('.forward-only-editor'); const r = document.createRange(); r.selectNodeContents(ed); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return s.toString().replace(/\\u200b/g, ''); })()`);
    ok('R14 a selection carries the real characters, as copy always has', copied.startsWith('The ledgers do.[^1] The working one'), copied.slice(0, 80));

    await open('fr-2');
    const d2 = await js(DRAWN);
    ok('R15 the count runs on across Sections: Section 2\'s first footnote is 2', d2.some((m) => m.chars === '[^1]' && !m.def && m.shows === '2') && d2.some((m) => m.def && m.shows === '2'), d2);
    // Revise draws them as Draft does; Publish numbers them across the Sections as the PDF and Word will
    await js('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="revise"]\')?.click(); null'); await sleep(1500);
    const rv = await js(DRAWN);
    ok('R17 Revise draws it the same', rv.some((m) => m.chars === '[^1]' && !m.def && m.shows === '2' && m.hidden), rv);
    await open('fr-1');
    await js('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="publish"]\')?.click(); null');
    await until("document.querySelectorAll('.reorg-pub-words').length >= 2"); await sleep(600);
    // PARKED (the L114 pair, Fable, Dec 24: Publish draws the marks as the file sets them, a raised number from an attribute, POLISH's publishPages.ts). The line as it stood, verbatim:
    //> const pub = await js("[...document.querySelectorAll('.reorg-pub-words')].map((w) => [...w.querySelectorAll('.md-fn:not(.md-fn-def) .md-fn-n')].map((n) => getComputedStyle(n, '::before').content.replace(/[\"\\s\\u2060]/g, '')).join(' '))");
    await until("!!document.querySelector('.reorg-pub sup.wz-pub-ref[data-n]')");
    const pub = await js("[...document.querySelectorAll('.reorg-pub-words')].map((w) => [...w.querySelectorAll('sup.wz-pub-ref')].map((n) => n.dataset.n ?? '').join(' '))");
    ok('R18 Publish counts the marks on from Section to Section', JSON.stringify(pub.slice(0, 2)) === JSON.stringify(['1 i', '2 3']), pub);

    // how the number sits in the line
    await open('fr-1');
    const widths = await js(`(() => { const c = document.createElement('canvas').getContext('2d'); const ed = ${LIVE}; const k = ed.getBoundingClientRect().width / ed.offsetWidth || 1; return [...ed.querySelectorAll('.md-fn:not(.md-fn-def)')].map((m) => { const n = m.querySelector('.md-fn-n'), s = getComputedStyle(n, '::before'); c.font = [s.fontStyle, s.fontWeight, s.fontSize, s.fontFamily].join(' '); return [+(m.getBoundingClientRect().width / k).toFixed(2), +c.measureText(n.dataset.n).width.toFixed(2)]; }); })()`);
    ok('R19 a raised number takes only its own width: no gap follows it but the space she typed', widths.length === 2 && widths.every(([a, b]) => b > 1 && Math.abs(a - b) <= 1), widths);
    await caretTo(3); await app.key('End'); await sleep(250);
    const caret = await js(`(() => { const s = getSelection(); if (!s.rangeCount) return null; const r = s.getRangeAt(0), q = r.getClientRects()[0] || r.getBoundingClientRect(); const m = ${LIVE}.querySelectorAll('.md-fn:not(.md-fn-def)')[1].getBoundingClientRect(); return { tall: +q.height.toFixed(1), off: +(q.left - m.right).toFixed(1) }; })()`);
    ok('R20 the caret after a mark at the end of a line can be seen, beside the number', !!caret && caret.tall >= 10 && Math.abs(caret.off) <= 4, caret);
    // copy, cut, split and join, and a tablet keyboard's composing: her words as they were before the numbers
    const line1 = ONE.split('\n')[0], mark = ONE.indexOf('[^1]'), dot = ONE.indexOf('do.');
    const select = (a, b) => js(`(() => { const ed = ${LIVE}; ed.focus(); const at = (n) => { const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let p = 0, t; while ((t = w.nextNode())) { if (p + t.data.length >= n) return [t, n - p]; p += t.data.length; } return null; }; const x = at(${a}), y = at(${b}); getSelection().setBaseAndExtent(x[0], x[1], y[0], y[1]); return true; })()`);
    const clip = (kind) => js(`(() => { const dt = new DataTransfer(); ${LIVE}.dispatchEvent(new ClipboardEvent('${kind}', { clipboardData: dt, bubbles: true, cancelable: true })); return dt.getData('text/plain'); })()`);
    await select(0, line1.length); await sleep(150);
    const clipped = await clip('copy');
    ok('R23 Copy gives her real characters, never the drawn numbers', clipped === line1, clipped);
    await select(dot, mark + 2); await sleep(150);
    await clip('cut'); await sleep(300);
    const cutTo = ONE.slice(0, dot) + ONE.slice(mark + 4);
    const cut = await stored('fr-1', cutTo);
    ok('R24 cutting a selection that ends inside a mark takes the whole mark, never half of it', cut === cutTo, cut);
    await app.keyCombo('z'); await stored('fr-1', ONE);
    await caretTo(mark + 4); await app.key('Enter'); await sleep(300);
    const splitTo = ONE.slice(0, mark + 4) + '\n' + ONE.slice(mark + 4);
    const split = await stored('fr-1', splitTo);
    await app.key('Backspace'); await sleep(300);
    const joined = await stored('fr-1', ONE);
    ok('R25 Enter just after a mark splits there, and Backspace joins it back', split === splitTo && joined === ONE, [split, joined]);
    await caretTo(mark + 4); await app.ime('wo'); await sleep(400);
    const imeTo = ONE.slice(0, mark + 4) + 'wo' + ONE.slice(mark + 4);
    const composed = await stored('fr-1', imeTo);
    ok('R26 a tablet keyboard composing just after a mark lands after the whole mark', composed === imeTo, composed);
    await app.keyCombo('z'); await stored('fr-1', ONE);
    await caretTo(ONE.indexOf('Two skippers'));
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8, modifiers: 2 });
    await sleep(3000);
    const word = await read('fr-1');
    ok('R27 deleting a word back from the start of a note leaves its number, as one Backspace does', word === ONE, word);
    if (word !== ONE) { await app.keyCombo('z'); await stored('fr-1', ONE); }
    await open('fr-4'); await sleep(1500);
    const copies = await js("(() => { const get = (all) => all.map((n) => n.dataset.n).join(' '); return { page: get([...document.querySelectorAll('.forward-only-editor .md-fn-n')].filter((n) => !n.closest('.wz-letter-measure'))), copy: get([...document.querySelectorAll('.wz-letter-measure .md-fn-n')]) }; })()");
    ok('R22 the hidden copy that counts her pages draws the same numbers', copies.page === '1 2 i 1 2 i' && copies.copy === copies.page, copies);
    // line ends fall differently in every face and at every size: all four themes, both sizes
    const seen = [];
    for (const [w, h] of [[1366, 768], [2560, 1250]]) {
      await app.emulateDpr(1, w, h);
      for (const theme of ['plateau', 'machina', 'flux', 'nomad']) {
        await js(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); null`);
        await open('fr-3');
        seen.push({ at: `${theme} ${w}`, ...(await js(`(() => { const ed = ${LIVE}; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), texts = []; let t; while ((t = w.nextNode())) texts.push(t); let bad = 0, parted = 0; const lines = new Set(); const marks = [...ed.querySelectorAll('.md-fn:not(.md-fn-def)')]; for (const m of marks) { let p = texts.indexOf(m.querySelector('.md-mark-hidden').firstChild) - 1; while (p >= 0 && !texts[p].data.length) p -= 1; const prev = texts[p], r = document.createRange(); r.setStart(prev, prev.data.length - 1); r.setEnd(prev, prev.data.length); const a = r.getBoundingClientRect(), b = m.querySelector('.md-fn-n').getBoundingClientRect(); lines.add(Math.round(a.top)); if (Math.abs(a.top - b.top) > a.height * 0.9) bad += 1; const q = texts[texts.indexOf([...texts].reverse().find((x) => m.contains(x))) + 1]; if (q && /^[,x]/.test(q.data)) { const c = document.createRange(); c.setStart(q, 0); c.setEnd(q, 1); if (Math.abs(c.getBoundingClientRect().top - a.top) > a.height * 0.9) parted += 1; } } return { marks: marks.length, lines: lines.size, bad, parted }; })()`)) });
      }
    }
    ok('R21 a raised number never starts a line, and what follows it parts from its word at most once in 300 (her plain characters did, up to 8 times)', seen.length === 8 && seen.every((x) => x.marks === 300 && x.lines > 8 && x.bad === 0 && x.parted <= 1), seen.map((x) => `${x.at} ${x.lines}/${x.bad}/${x.parted}`).join(', '));
    await app.emulateDpr(1, 1366, 768);
    await js("localStorage.removeItem('wrizo-theme'); null");
    await open('fr-3');
    const own = await js(`(() => { const m = ${LIVE}.querySelector('.md-fn'); return [getComputedStyle(m).whiteSpace, getComputedStyle(m.parentElement).whiteSpace]; })()`);
    ok('R31 a mark brings no line-breaking rule of its own (one such rule added 20 ms to every key on a long page)', own[0] === own[1], own);

    const level = await js(`(() => { const ed = ${LIVE}; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), texts = []; let t; while ((t = w.nextNode())) texts.push(t); const r = document.createRange(); let most = 0, n = 0; for (const m of [...ed.querySelectorAll('.md-fn:not(.md-fn-def)')].slice(0, 80)) { let p = texts.indexOf(m.querySelector('.md-mark-hidden').firstChild) - 1; while (p >= 0 && !texts[p].data.length) p -= 1; r.setStart(texts[p], texts[p].data.length - 1); r.setEnd(texts[p], texts[p].data.length); const a = r.getBoundingClientRect(); const inside = texts.filter((x) => m.contains(x)); r.selectNodeContents(inside[inside.length - 1]); const b = r.getBoundingClientRect(); if (Math.abs(b.top - a.top) < a.height * 0.9) { n += 1; most = Math.max(most, Math.abs(b.top - a.top)); } } return { n, most: +most.toFixed(2) }; })()`);
    ok('R30 what a mark holds sits level with her words, so the page counter never reads a mark as a line of its own', level.n > 40 && level.most <= 1, level);

    await js("localStorage.setItem('wrizo-mode-page-fr-2', 'journal'); null");
    await open('fr-2');
    const d3 = await js(DRAWN);
    ok('R16 Free Write draws it the same', d3.some((m) => m.chars === '[^1]' && m.shows === '2' && m.hidden), d3);
    await open('fr-5');
    await js("document.querySelector('.forward-only-editor').focus(); null");
    await app.key('Backspace'); await sleep(3000);
    const tipped = await read('fr-5');
    ok('R28 in Free Write one Backspace after a mark takes the whole mark', tipped === 'The end.', tipped);
  });
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
}
const failed = checks.filter((c) => !c.pass).length;
const short = checks.length < EXPECTED;
console.log(!failed && !short
  ? `\nNOTES-RAISED-DEC22 VERIFY: PASS (${checks.length} checks)`
  : `\nNOTES-RAISED-DEC22 VERIFY: FAIL - ${failed}/${checks.length} failed${short ? ` (only ${checks.length} of ${EXPECTED} ran)` : ''}`);
process.exit(!failed && !short ? 0 : 1);
