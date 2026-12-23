// TRUST, Dec 22 (Fable, 6:45 pm: the first half of Cite's page trial): a footnote's mark is DRAWN as a small raised number, counted as it will print (an endnote's as i, ii, iii), its note line begins
// with the same number, and the real characters stay in her words. One step for the arrows; one Backspace takes the whole mark and one Undo brings it back; copy gives the characters; the page does not move.
// Draft, Free Write; the words stored are never changed by drawing. Run (from apps/desktop): node scripts/harness/notes-raised-dec22.mjs   (a box turn, or GitHub Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const EXPECTED = 18;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass ? '' : ' | ' + checks[checks.length - 1].detail.slice(0, 300))); }; // eslint-disable-line no-console
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const ONE = 'The ledgers do.[^1] The working one runs from the landing.[^e1]\nA plain line with no mark at all.\n\n[^1]: Two skippers gave the date.\n[^e1]: The book was rebound.';
const TWO = 'Three books survive.[^1] Two agree.[^2]\n\n[^1]: Tonnage is in the old measure.\n[^2]: The first leaf is gone.';
// what stands around the caret, in the editor's own characters
const AT = "(() => { const ed = document.querySelector('.forward-only-editor'); const s = getSelection(); if (!ed || !s.rangeCount || !ed.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.focusNode, s.focusOffset); return r.toString().length; })()";
// each drawn mark: its stored characters, what is drawn, whether the characters are invisible
const DRAWN = "[...document.querySelectorAll('.forward-only-editor .md-fn')].map((m) => { const n = m.querySelector('.md-fn-n'); return { chars: m.textContent, def: m.classList.contains('md-fn-def'), shows: n ? getComputedStyle(n, '::before').content.replace(/^\"|\"$/g, '') : null, hidden: [...m.querySelectorAll('.md-mark-hidden')].every((h) => getComputedStyle(h).fontSize === '0px') }; })";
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
    const pub = await js("[...document.querySelectorAll('.reorg-pub-words')].map((w) => [...w.querySelectorAll('.md-fn:not(.md-fn-def) .md-fn-n')].map((n) => getComputedStyle(n, '::before').content.replace(/^\"|\"$/g, '')).join(' '))");
    ok('R18 Publish counts the marks on from Section to Section', JSON.stringify(pub.slice(0, 2)) === JSON.stringify(['1 i', '2 3']), pub);

    await js("localStorage.setItem('wrizo-mode-page-fr-2', 'journal'); null");
    await open('fr-2');
    const d3 = await js(DRAWN);
    ok('R16 Free Write draws it the same', d3.some((m) => m.chars === '[^1]' && m.shows === '2' && m.hidden), d3);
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
