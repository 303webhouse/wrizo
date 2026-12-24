// TWO CITES SIDE BY SIDE ARE ONE, ON HER PAGE TOO (TRUST; Fable, Dec 23, 10:32 am: "Drawn that way on her page too"). The page reads as what goes out: one pair of brackets (APA by alphabet, MLA in her
// order), Chicago one raised number and one row in the Footnotes list. A press opens the source that part reads as, though APA stands them in another order than hers. Her words never change.
// Run (from apps/desktop): node scripts/harness/cite-together-dec23-live.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 8;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const PAIR = 'Both say it [@c-brandt] [@c-alder|p. 4]. Alone: [@c-alder]. Tight [@c-zed][@c-alder].';
const CHI = 'Both say it [@c-brandt] [@c-alder|p. 4]. Then mine.[^1]\n\n[^1]: A note of my own.';
const CARDS = [['c-alder', 'Alder, R.', '2019', 'Tide and Ledger'], ['c-brandt', 'Brandt, K.; Oyelaran, T.', '2021', 'Two Clocks'], ['c-zed', 'Zed, Q.', '1999', 'Last Words']]
  .map(([id, authors, year, title], i) => ({ id, kind: 'text', x: 40, y: 40 + i * 140, w: 260, h: 120, z: 1 + i, text: title, cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': authors, 'src-year': year, 'src-title': title } }));
const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
// what she reads: her letters, and what is drawn in a mark's place
const LINE = `(() => { const q = (v) => (v && v !== 'none' && v !== 'normal' ? v.replace(/^"|"$/g, '') : '');
  const walk = (n) => { if (n.nodeType === 3) return n.textContent; if (n.nodeType !== 1 || n.classList.contains('md-mark-hidden') || n.classList.contains('md-fn-ch')) return '';
    return q(getComputedStyle(n, '::before').content) + [...n.childNodes].map(walk).join(''); };
  return walk(${LIVE}).replace(/[\\u200b\\u2060]/g, '').trim(); })()`;
const NUMBERS = `[...${LIVE}.querySelectorAll('.md-fn:not(.md-fn-def) .md-fn-n, .md-cite .md-cite-t')].map((t) => getComputedStyle(t, '::before').content.replace(/["\\s\\u2060]/g, '')).filter((s) => s && s !== 'none')`;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const press = async (find) => { const at = await js(`(() => { const e = ${find}; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = [...e.getClientRects()][0] || e.getBoundingClientRect(); return { x: Math.round(r.left + Math.max(2, r.width / 2)), y: Math.round(r.top + r.height / 2) }; })()`); if (!at) return false; await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(1100); return true; };
    const read = async (id) => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).text ?? null)`); };
    const open = async (id) => { await js(`location.hash = '#/page/${id}'; null`); await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor .md-cite') && !document.querySelector('.wz-splash')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(1500); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoDocSettings && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const d = window.wrizoCreateDrawer('Harbour Work'); const p = window.wrizoCreateBinder('Two Calendars', 'book', d.id ?? d), q = window.wrizoCreateBinder('The Other Book', 'book', d.id ?? d);   // a guide is its Doc's: two Docs, two guides
      const page = (id, text, orderIndex, doc) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + orderIndex + '.000Z', source: 'page', origin: 'project', projectId: doc.id ?? doc, pageType: 'manuscript' });
      page('tg-a', ${J(PAIR)}, 0, p); page('tg-c', ${J(CHI)}, 1, q); window.wrizoPatchEntry('tg-a', { orderIndex: 0 }); window.wrizoPatchEntry('tg-c', { orderIndex: 1 });
      window.wrizoCreateJournalPage({ id: 'tg-src', pageType: 'board', origin: 'project', projectId: p.id ?? p, createdAt: '2026-04-01T00:00:05.000Z', text: 'References', boxes: ${J(CARDS)} });
      window.wrizoDocSettings.set('tg-a', { styleGuide: 'apa' }); window.wrizoDocSettings.set('tg-c', { styleGuide: 'chicago' });
      localStorage.setItem('wrizo-mode-page-tg-a', 'drafting'); localStorage.setItem('wrizo-mode-page-tg-c', 'drafting'); window.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); null");
    await open('tg-a');
    const apa = await js(LINE), WANT = 'Both say it (Alder, 2019, p. 4; Brandt & Oyelaran, 2021). Alone: (Alder, 2019). Tight (Alder, 2019; Zed, 1999).';
    ok('W1 APA: side by side is one pair of brackets on the page, in the alphabet\'s order, with a space between them or not', apa === WANT, apa);
    await press(`[...${LIVE}.querySelectorAll('.md-cite-t')].find((t) => getComputedStyle(t, '::before').content.includes('p. 4'))`);
    const opened = await js("(() => { const d = document.querySelector('.wz-link-dock'), f = document.querySelector('[data-cite-box] [data-cite-page]'); return [d ? d.textContent.includes('Tide and Ledger') : null, f ? f.value : null]; })()");
    ok('W2 a press on Alder\'s part opens Alder\'s source and Alder\'s page number, though she put them second', J(opened) === J([true, '4']), opened);
    // she types only where the box is: a select-all over her page would write on it
    if (await press("document.querySelector('[data-cite-box] [data-cite-page]')")) { await app.keyCombo('a'); await app.type('9'); await sleep(600); }
    const shown = await js(LINE);
    ok('W3 the number she types shows in that part before it is kept', shown === WANT.replace('p. 4', 'p. 9'), shown);
    await app.key('Escape'); await sleep(700);
    const after = await js(LINE);
    ok('W4 and Escape puts it back', after === WANT, after);
    await js("window.wrizoDocSettings.set('tg-a', { styleGuide: 'mla' }); window.wrizoFlushNow(); null"); await sleep(1500);
    const mla = await js(LINE);
    ok('W5 MLA: one pair of brackets, in her order', mla === 'Both say it (Brandt and Oyelaran; Alder 4). Alone: (Alder). Tight (Zed; Alder).', mla);
    await open('tg-c');
    const nums = await js(NUMBERS);
    ok('W6 Chicago: one raised number for the pair, her own note next', J(nums) === J(['1', '2']), nums);
    await js('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="draft"]\')?.click(); null'); await sleep(700);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
    await js("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(700);
    if (!(await js("!!document.querySelector('.wz-sliver [data-note-row]')"))) { await js("document.querySelector('.wz-sliver [data-notes-fold]')?.click(); null"); await sleep(600); }
    const rows = await js("[...document.querySelectorAll('.wz-sliver [data-note-row] .wz-note-words')].map((e) => e.textContent.trim())");
    ok('W7 and one row in the Footnotes list, both sources with a semicolon between', rows.length === 2 && /Brandt.*; R\. Alder.* 4\.$/.test(rows[0]) && !rows[0].includes('.;') && rows[1] === 'A note of my own.', rows);
    const kept = [await read('tg-a'), await read('tg-c')];
    ok('W8 none of her words changed', J(kept) === J([PAIR, CHI]), kept);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCITE-TOGETHER-LIVE VERIFY: PASS (${checks.length} checks)` : `\nCITE-TOGETHER-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
