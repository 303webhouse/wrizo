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
  textTop: ".md-fn-ch{font-size:inherit!important;display:inline-block;width:0;-webkit-text-fill-color:transparent}.md-fn{white-space:nowrap}.md-fn-n{vertical-align:text-top!important;line-height:normal!important}",
  small: ".md-fn-ch{font-size:inherit!important;display:inline-block;width:0;-webkit-text-fill-color:transparent}.md-fn{white-space:nowrap}",
  plain: ".md-fn{display:none!important}",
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
    for (const [w, h] of [[1366, 768], [2560, 1250]]) for (const theme of ['plateau', 'machina', 'flux', 'nomad']) {
      await app.emulateDpr(1, w, h);
      await js(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); null`);
      for (const [name, css] of Object.entries(VARIANTS)) {
        await open('fr-3', css);
        const r = await js(`(() => { const ed = ${LIVE}; const marks = [...ed.querySelectorAll('.md-fn:not(.md-fn-def)')]; const nodes = []; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) nodes.push(t); const R = document.createRange(); const rects = (list) => list.flatMap((n) => { R.selectNodeContents(n); return [...R.getClientRects()]; }).filter((q) => q.height >= 4); const count = (list) => { const tops = rects(list).map((q) => q.top).sort((x, y) => x - y), lt = []; for (const v of tops) if (!lt.length || v - lt[lt.length - 1] > 3) lt.push(v); return lt.length; }; const rows = [...ed.querySelectorAll('.wz-row')]; const row = rows.find((x) => x.querySelector('.md-fn')) || ed; const inRow = nodes.filter((n) => row.contains(n)); const plain = inRow.filter((n) => !n.parentElement.closest('.md-fn')); let d = 0; for (const m of marks.slice(0, 40)) { const ch = m.querySelector('.md-fn-ch').firstChild; const i = nodes.indexOf(m.querySelector('.md-mark-hidden').firstChild); let p = i - 1; while (p >= 0 && !nodes[p].data.length) p -= 1; R.setStart(nodes[p], nodes[p].data.length - 1); R.setEnd(nodes[p], nodes[p].data.length); const a = R.getBoundingClientRect(); R.selectNodeContents(ch); const b = R.getBoundingClientRect(); if (Math.abs(b.top - a.top) < 40) d = Math.abs(b.top - a.top) > Math.abs(d) ? +(b.top - a.top).toFixed(1) : d; } const g = marks[0].querySelector('.md-fn-n'), k = ed.getBoundingClientRect().width / ed.offsetWidth || 1, c2 = document.createElement('canvas').getContext('2d'), s2 = getComputedStyle(g, '::before'); c2.font = [s2.fontStyle, s2.fontWeight, s2.fontSize, s2.fontFamily].join(' '); return { lines: count(plain), counted: count(inRow), dTop: d, perLine: +(row.getBoundingClientRect().height / count(plain)).toFixed(2), extra: +(marks[0].getBoundingClientRect().width / k - c2.measureText(g.dataset.n).width).toFixed(1) }; })()`);
        await open('fr-1', css);
        await js(`(() => { const ed = ${LIVE}; ed.focus(); const t = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT).nextNode(); getSelection().setBaseAndExtent(t, 3, t, 3); return null; })()`);
        await app.key('End'); await sleep(300);
        const caret = await js(`(() => { const r = getSelection().getRangeAt(0), q = r.getClientRects()[0] || r.getBoundingClientRect(); const m = ${LIVE}.querySelectorAll('.md-fn:not(.md-fn-def)')[1].getBoundingClientRect(); return [+q.height.toFixed(1), +(q.left - m.right).toFixed(1)]; })()`);
        ok(`${w} ${theme} ${name}`, false, { ...r, caret });
      }
    }
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
console.log(`\nTRUST-PROBE-RAISED VERIFY: FAIL - ${checks.length} measured`);
process.exit(1);
