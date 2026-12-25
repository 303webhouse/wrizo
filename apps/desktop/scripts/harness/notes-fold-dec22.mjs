// TRUST, Dec 22 (Fable, 5:32 pm: "Build 6 now"; the drawing: menus-r2-09, the Footnotes fold at the foot of Sections): footnotes to endnotes and back, EVERY Section in one act, with one Undo, and
// "press one and the page goes to it". Nothing new is saved: the labels already in her words are renamed. Draft and Revise only (where the list has its row menus). The page does not move.
// Run (from apps/desktop): node scripts/harness/notes-fold-dec22.mjs   (a box turn, or GitHub Actions)
// the product's own defaults (the first run of this file pinned the old Arbor, `?arbor2=0`, and found no fold there)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const EXPECTED = 20;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass ? '' : ' | ' + checks[checks.length - 1].detail.slice(0, 300))); }; // eslint-disable-line no-console
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const ONE = 'The harbour keeps two calendars.[^1] The working one runs from the first landing.\n\n[^1]: Two skippers gave the same date without being asked.';
const TWO = 'Three books survive.[^1] Two agree.[^2]\n\n[^1]: The 1841 book was rebound.\n[^2]: Tonnage is in the old measure, and the old measure was changed twice in the years the book covers, so both figures are given.';
const toEnd = (t) => t.replace(/\[\^(\d+)\]/g, '[^e$1]');
const PAGE = "(() => ['.mode-pagecol', '.forward-only-editor'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v)).join(','); }).join(' | '))()";
// what stands just before the caret, and whether it is one point
const CARET = "(() => { const ed = document.querySelector('.forward-only-editor'); const s = getSelection(); if (!ed || !s.rangeCount || !ed.contains(s.anchorNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.focusNode, s.focusOffset); return { collapsed: s.isCollapsed, before: r.toString().slice(-24) }; })()";

try {
await withHarness(async (app) => {
  const js = (e) => app.evalJs(e);
  const until = async (expr, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* between screens */ } await sleep(120); } return false; };
  const stored = async (id) => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).text ?? null)`); };
  const storedBoth = async (a, b) => { for (let i = 0; i < 20; i += 1) { const [x, y] = [await stored('ns-1'), await stored('ns-2')]; if (x === a && y === b) return [x, y]; await sleep(150); } return [await stored('ns-1'), await stored('ns-2')]; };

  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* recorded below */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams' });
  await js(`(() => { const d = window.wrizoCreateDrawer('Harbour Work'); const p = window.wrizoCreateBinder('Two Calendars', 'book', d.id ?? d);
    const page = (id, text, orderIndex) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + orderIndex + '.000Z', source: 'page', origin: 'project', projectId: p.id ?? p, pageType: 'manuscript' });
    page('ns-1', ${J(ONE)}, 0); page('ns-2', ${J(TWO)}, 1);
    window.wrizoPatchEntry('ns-1', { orderIndex: 0 }); window.wrizoPatchEntry('ns-2', { orderIndex: 1 });
    window.wrizoCreateJournalPage({ id: 'ns-plain', text: 'No notes here.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' });
    localStorage.setItem('wrizo-mode-page-ns-1', 'drafting'); localStorage.setItem('wrizo-mode-page-ns-2', 'drafting'); localStorage.setItem('wrizo-mode-page-ns-plain', 'drafting'); window.wrizoFlushNow(); return true; })()`);

  const openSections = async (id, theme = 'machina') => {
    await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
    await js(`window.wrizoTheme.set(${J(theme)}); null`);
    await js(`location.hash = '#/page/${id}'; null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-sliver-grip')", { label: 'the page', timeout: 15000 });
    await sleep(900);
    await js('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="draft"]\')?.click(); null'); await sleep(700);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
    await js("document.getElementById('wz-sliver-tab-parts')?.click(); null");
    await until("document.querySelector('.wz-sliver .reorg-parts-list')");
    await sleep(300);
  };
  const FOLD = "document.querySelector('.wz-sliver [data-notes-fold]')";
  const rows = () => js("[...document.querySelectorAll('.wz-sliver [data-note-row]')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim())");
  const pressed = () => js("[...document.querySelectorAll('.wz-sliver [data-notes-to]')].map((b) => b.getAttribute('data-notes-to') + ':' + b.getAttribute('aria-pressed')).join(' ')");
  const press = (sel) => js(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);

  await openSections('ns-1');
  ok('F1 the Sections tab has a Footnotes fold under the list, with the count', await js(`(() => { const f = ${FOLD}; const l = document.querySelector('.wz-sliver .reorg-parts-list'); return !!f && /Footnotes/.test(f.textContent) && /3/.test(f.textContent) && l.getBoundingClientRect().bottom <= f.getBoundingClientRect().top + 1; })()`), await js(`${FOLD}?.textContent ?? 'no fold'`));
  const list = await rows();
  ok('F2 it lists every note in Section order, with its words', list.length === 3 && /^1 ?Two skippers/.test(list[0]) && /^2 ?The 1841/.test(list[1]) && /^3 ?Tonnage/.test(list[2]), list);
  ok('F3 Footnotes is the one pressed', (await pressed()) === 'footnote:true endnote:false', await pressed());

  const before = await js(PAGE);
  await press('.wz-sliver [data-notes-to="endnote"]'); await sleep(700);
  const after = await storedBoth(toEnd(ONE), toEnd(TWO));
  ok('F4 one press turns every Section\'s footnotes into endnotes', after[0] === toEnd(ONE) && after[1] === toEnd(TWO), after);
  ok('F5 the open page shows its new marker, and the page has not moved', (await js("document.querySelector('.forward-only-editor').textContent.includes('[^e1]')")) && (await js(PAGE)) === before, `${before} -> ${await js(PAGE)}`);
  ok('F6 the fold says Endnotes now, with Endnotes pressed and an Undo', (await js(`/Endnotes/i.test(${FOLD}?.textContent ?? '')`)) && (await pressed()) === 'footnote:false endnote:true' && (await js("!!document.querySelector('.wz-sliver [data-parts-undo]')")), await pressed());
  await press('.wz-sliver [data-parts-undo]'); await sleep(700);
  const undone = await storedBoth(ONE, TWO);
  ok('F7 one Undo puts both Sections back to the letter', undone[0] === ONE && undone[1] === TWO, undone);
  await press('.wz-sliver [data-notes-to="endnote"]'); await sleep(600);
  await press('.wz-sliver [data-notes-to="footnote"]'); await sleep(600);
  const round = await storedBoth(ONE, TWO);
  ok('F8 to endnotes and back again leaves her words as they were', round[0] === ONE && round[1] === TWO, round);

  await press('.wz-sliver [data-note-row="0"]'); await sleep(900);
  const here = await js(CARET);
  ok('F9 pressing a note in the open Section puts her caret just after its mark', !!here && here.collapsed && here.before.endsWith('calendars.[^1]') && (await js("location.hash.includes('ns-1')")), here);
  await press('.wz-sliver [data-note-row="2"]');
  await until("location.hash.includes('ns-2')"); await sleep(1500);
  const there = await js(CARET);
  ok('F10 pressing a note in another Section opens that Section', await js("location.hash.includes('ns-2')"), await js('location.hash'));
  ok('F11 and her caret stands just after that note\'s mark', !!there && there.collapsed && there.before.endsWith('agree.[^2]'), there);

  // ---- the dress, as drawing 09 (Fable, 6:45 pm), measured at 2560 x 1250 and 1366 x 768 ----
  const DRESS = `(() => { const f = document.querySelector('.wz-sliver [data-notes]'); if (!f) return null; const px = (e, p) => parseFloat(getComputedStyle(e)[p]); const head = f.querySelector('[data-notes-fold] .reorg-parts-head'); const b = [...f.querySelectorAll('[data-notes-to]')]; const rows = [...f.querySelectorAll('[data-note-row]')]; const words = rows.map((r) => r.querySelector('.wz-note-words'));
    return { head: head && px(head, 'fontSize'), caps: head && getComputedStyle(head).textTransform + ' ' + getComputedStyle(head).fontVariantCaps, btnH: b.map((x) => Math.round(x.getBoundingClientRect().height)), btnTop: b.map((x) => Math.round(x.getBoundingClientRect().top)), btnFont: b.map((x) => px(x, 'fontSize')), fill: b.map((x) => getComputedStyle(x).backgroundColor),
      pitch: rows.length > 1 ? Math.round(rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top) : null, font: words[0] && px(words[0], 'fontSize'), face: words[0] && getComputedStyle(words[0]).fontFamily, page: getComputedStyle(document.querySelector('.forward-only-editor')).fontFamily, long: words[2] && { cut: words[2].scrollWidth > words[2].clientWidth + 1, h: Math.round(words[2].getBoundingClientRect().height), overflow: getComputedStyle(words[2]).textOverflow } }; })()`;
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, w, h);
    await openSections('ns-1');
    const d = await js(DRESS);
    if (w === 2560) {
      // SUPERSEDED (PRESETS-B, Dec 25: one heading, Title Case, in the new menus (the menu review, rule 2; Fable, Dec 25, 1:42 am)). As it stood:
      //> ok('D1 the head is one of the menu\'s labels: capitals, 13, the count beside it', !!d && d.head === 13 && /uppercase|small-caps/.test(d.caps), d);
      ok('D1 [successor] the head is a heading of this tab: Title Case, 13, the count beside it', !!d && d.head === 13 && d.caps === 'none normal', d);
      ok('D2 the switch is two filled buttons side by side, 36 high, words 15', !!d && d.btnH.every((x) => x >= 35 && x <= 37) && d.btnTop[0] === d.btnTop[1] && d.btnFont.every((x) => x === 15) && d.fill.every((c) => c !== 'rgba(0, 0, 0, 0)') && d.fill[0] !== d.fill[1], d);
      // as first written, verbatim: ok('D3 the notes are in the page\'s own face at 15, rows about 30 apart', !!d && d.font === 15 && /Garamond/i.test(d.face) && d.pitch >= 28 && d.pitch <= 34, d);
      // PARKED (Fable, Dec 23: the menus wear the drawn look on every Page now, and its rows stand 36 apart at 2560 and 28 at 1366), verbatim: ok('D3 the notes are in the page\'s own face at 15, rows about 30 apart', !!d && d.font === 15 && !!d.face && d.face === d.page && d.pitch >= 28 && d.pitch <= 34, d);
      ok('D3 [successor] the notes are in the page\'s own face at 15, rows 36 apart, as the menu\'s own', !!d && d.font === 15 && !!d.face && d.face === d.page && d.pitch >= 35 && d.pitch <= 37, d);
      ok('D4 a long note is one line, cut with an ellipsis', !!d && d.long?.cut && d.long.overflow === 'ellipsis' && d.long.h <= 24, d && d.long);
    } else ok('D5 [successor; was "about 24 apart"] at 1366 the rows are 28 apart, as the menu\'s own', !!d && d.pitch >= 27 && d.pitch <= 29, d);
  }
  await app.emulateDpr(1, 1920, 1080);
  // Nomad (Fable, 7:19 pm: "the chosen button has two marks, its line and a short dash under it. One of them goes"): its own sand underline wobbled, so its dark edge showed as a second mark
  await openSections('ns-1', 'nomad');
  const one = await js(`(() => { const b = document.querySelector('.wz-sliver [data-notes-to="footnote"]'); if (!b) return null; const a = getComputedStyle(b, '::after'), c = getComputedStyle(b); return { filter: a.filter, content: a.content, shadow: c.boxShadow, under: c.textDecorationLine }; })()`);
  ok('D6 in Nomad the chosen button has one mark: a straight line, no wobble, no underline', !!one && one.filter === 'none' && one.content !== 'none' && one.shadow === 'none' && one.under === 'none', one);

  await openSections('ns-plain');
  ok('F12 a Page with no notes has no fold at all', (await js(`!${FOLD}`)) && (await js("!!document.querySelector('.wz-sliver .reorg-parts-list')")), await js(`${FOLD}?.textContent ?? 'none'`));
  for (const theme of ['plateau', 'flux']) {
    await openSections('ns-1', theme);
    ok(`F13 in ${theme === 'plateau' ? 'Arbor' : 'Flux'} the fold stands and can be read`, await js(`(() => { const f = ${FOLD}; const r = f && f.getBoundingClientRect(); return !!r && r.width > 100 && r.height >= 20 && document.querySelectorAll('.wz-sliver [data-note-row]').length === 3; })()`), await js(`${FOLD}?.textContent ?? 'no fold'`));
  }
});
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
}

const failed = checks.filter((c) => !c.pass).length;
const short = checks.length < EXPECTED;
console.log(!failed && !short
  ? `\nNOTES-FOLD-DEC22 VERIFY: PASS (${checks.length} checks)`
  : `\nNOTES-FOLD-DEC22 VERIFY: FAIL - ${failed}/${checks.length} failed${short ? ` (only ${checks.length} of ${EXPECTED} ran)` : ''}`);
process.exit(!failed && !short ? 0 : 1);
