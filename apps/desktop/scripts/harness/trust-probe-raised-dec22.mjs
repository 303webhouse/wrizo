// TRUST, Dec 22 (Fable, 6:45 pm: the first half of Cite's page trial): a footnote's mark is DRAWN as a small raised number, counted as it will print (an endnote's as i, ii, iii), its note line begins
// with the same number, and the real characters stay in her words. One step for the arrows; one Backspace takes the whole mark and one Undo brings it back; copy gives the characters; the page does not move.
// Draft, Free Write; the words stored are never changed by drawing. Run (from apps/desktop): node scripts/harness/notes-raised-dec22.mjs   (a box turn, or GitHub Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const EXPECTED = 28;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass ? '' : ' | ' + checks[checks.length - 1].detail.slice(0, 300))); }; // eslint-disable-line no-console
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const ONE = 'The ledgers do.[^1] The working one runs from the landing.[^e1]\nA plain line with no mark at all.\n\n[^1]: Two skippers gave the date.\n[^e1]: The book was rebound.';
const TWO = 'Three books survive.[^1] Two agree.[^2]\n\n[^1]: Tonnage is in the old measure.\n[^2]: The first leaf is gone.';
// what stands around the caret, in the editor's own characters
// many marks after words of many lengths, with and without a full stop, so that line ends fall everywhere among them
const WRAP = Array.from({ length: 300 }, (_, i) => ['a', 'bb', 'ccc', 'dddd', 'eeeee', 'ffffff', 'ggggggg'][i % 7] + (i % 3 ? '' : '.') + '[^1]').join(' ') + '\n\n[^1]: A note.';
const AT = "(() => { const ed = document.querySelector('.forward-only-editor'); const s = getSelection(); if (!ed || !s.rangeCount || !ed.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.focusNode, s.focusOffset); return r.toString().length; })()";
// each drawn mark: its stored characters, what is drawn, whether the characters are invisible
// the writer's page, not the hidden copy that counts its pages
const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
const DRAWN = "[...document.querySelectorAll('.forward-only-editor .md-fn')].filter((m) => !m.closest('.wz-letter-measure')).map((m) => { const n = m.querySelector('.md-fn-n'); return { chars: m.textContent, def: m.classList.contains('md-fn-def'), shows: n ? getComputedStyle(n, '::before').content.replace(/^\"|\"$/g, '') : null, hidden: [...m.querySelectorAll('.md-mark-hidden')].every((h) => getComputedStyle(h).fontSize === '0px') }; })";
const PAGE = "(() => ['.mode-pagecol', '.forward-only-editor'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width].map((v) => Math.round(v)).join(','); }).join(' | '))()";

const VARIANTS = {
  old: '.md-fn-ch{font-size:inherit!important;-webkit-text-fill-color:transparent}',
  zero: '',
  block: '.md-fn-ch{font-size:inherit!important;display:inline-block;width:0;-webkit-text-fill-color:transparent}',
  blockNowrap: '.md-fn-ch{font-size:inherit!important;display:inline-block;width:0;-webkit-text-fill-color:transparent}.md-fn{white-space:nowrap}',
  absolute: '.md-fn-ch{font-size:inherit!important;position:absolute;-webkit-text-fill-color:transparent}',
  absNowrap: '.md-fn-ch{font-size:inherit!important;position:absolute;-webkit-text-fill-color:transparent}.md-fn{white-space:nowrap}',
  margin: '.md-fn-ch{font-size:inherit!important;margin-left:-.55ch;-webkit-text-fill-color:transparent}',
};
const MIX = Array.from({ length: 300 }, (_, i) => ['a', 'bb', 'ccc', 'dddd', 'eeeee', 'ffffff', 'ggggggg'][i % 7] + (i % 3 ? '' : '.') + '[^1]' + (i % 4 === 1 ? ',' : i % 4 === 2 ? 'x' : '')).join(' ') + '\n\n[^1]: A note.';
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const d = window.wrizoCreateDrawer('Harbour Work'); const p = window.wrizoCreateBinder('Two Calendars', 'book', d.id); const q = window.wrizoCreateBinder('Line Ends', 'book', d.id);
      window.wrizoCreateJournalPage({ id: 'fr-1', text: ${J(ONE)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, pageType: 'manuscript' });
      window.wrizoCreateJournalPage({ id: 'fr-3', text: ${J(MIX)}, createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', projectId: q.id, pageType: 'manuscript' });
      localStorage.setItem('wrizo-mode-page-fr-1', 'drafting'); localStorage.setItem('wrizo-mode-page-fr-3', 'drafting'); window.wrizoFlushNow(); return true; })()`);
    const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
    const open = async (id, css) => { await js(`location.hash = '#/page/${id}'; null`); await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }); await js(`(() => { const s = document.createElement('style'); s.textContent = ${J(css)}; document.head.appendChild(s); return null; })()`); await sleep(1200); };
    for (const [name, css] of Object.entries(VARIANTS)) {
      await open('fr-1', css);
      const widths = await js(`(() => { const c = document.createElement('canvas').getContext('2d'); return [...${LIVE}.querySelectorAll('.md-fn:not(.md-fn-def)')].map((m) => { const n = m.querySelector('.md-fn-n'), s = getComputedStyle(n, '::before'); c.font = [s.fontStyle, s.fontWeight, s.fontSize, s.fontFamily].join(' '); return +(m.getBoundingClientRect().width - c.measureText(n.dataset.n).width).toFixed(1); }); })()`);
      await js(`(() => { const ed = ${LIVE}; ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), t = w.nextNode(); getSelection().setBaseAndExtent(t, 3, t, 3); return null; })()`);
      await app.key('End'); await sleep(300);
      const caret = await js(`(() => { const r = getSelection().getRangeAt(0), q = r.getClientRects()[0] || r.getBoundingClientRect(); const m = ${LIVE}.querySelectorAll('.md-fn:not(.md-fn-def)')[1].getBoundingClientRect(); return [+q.height.toFixed(1), +(q.left - m.right).toFixed(1)]; })()`);
      await open('fr-3', css);
      const wraps = await js(`(() => { const ed = ${LIVE}; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), texts = []; let t; while ((t = w.nextNode())) texts.push(t); const box = (node, i) => { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return r.getBoundingClientRect(); }; let before = 0, after = 0; const lines = new Set(); for (const m of ed.querySelectorAll('.md-fn:not(.md-fn-def)')) { const inside = texts.filter((x) => m.contains(x)); let p = texts.indexOf(inside[0]) - 1; while (p >= 0 && !texts[p].data.length) p -= 1; const a = box(texts[p], texts[p].data.length - 1), b = m.querySelector('.md-fn-n').getBoundingClientRect(); lines.add(Math.round(a.top)); if (Math.abs(a.top - b.top) > a.height * 0.9) before += 1; const q = texts[texts.indexOf(inside[inside.length - 1]) + 1]; if (q && /^[,x]/.test(q.data)) { const c = box(q, 0); if (Math.abs(c.top - a.top) > a.height * 0.9) after += 1; } } return { lines: lines.size, numberStartsLine: before, nextCharParted: after }; })()`);
      ok(`${name}`, false, { extraWidth: widths, caret, ...wraps });
    }
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
console.log(`\nTRUST-PROBE-RAISED VERIFY: FAIL - ${checks.length} measured`);
process.exit(1);
