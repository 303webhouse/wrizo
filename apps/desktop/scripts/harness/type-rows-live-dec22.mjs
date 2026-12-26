// PAGE SETTINGS' TYPE ROW (Fable, Dec 22, 8:26 pm; picture 16; round 2 section 7). Machina and Arbor, 1366 x 768, the Front menu's Text tab.
//   T1  a Page with no type reads Blank at the head of Page Settings, above its other rows; no Middle Tab row while only Ink is built
//   T2  Paper: kept on the loose Page's own settings; the Style Guide appears and Page Settings drops its three rows, at once
//   T3  Blank takes the type off (absent, not stored as blank); the Style Guide goes and the rows come back
//   T4  on a Doc of two Sections the type is kept on the Doc's record; the other Section reads it too
//   T5  her words are untouched and the editor is the same node
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/type-rows-live-dec22.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const WORDS = 'The harbour keeps two calendars.';
const KEPT = `(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'), ps = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]');
  const e = (id) => es.find((x) => x.id === id) || {}; const doc = ps.find((p) => p.title === 'Two Calendars') || {};
  return { loose: (e('ty-loose').pageSettings || {}).menuType ?? null, has: 'menuType' in (e('ty-loose').pageSettings || {}), doc: (doc.docSettings || {}).menuType ?? null, words: [e('ty-loose').text, e('ty-1').text, e('ty-2').text], onParts: ['ty-1', 'ty-2'].map((id) => (e(id).pageSettings || {}).menuType ?? null) }; })()`;
const READ = `(() => { const sel = document.querySelector('.wz-sliver-panel [data-page-type]'); const z = document.querySelector('[data-text-fold-body="pagesetup"] .wz-page-setup'); if (!sel || !z) return null;
  return { value: sel.value, shown: sel.options[sel.selectedIndex].textContent, head: !!(sel.compareDocumentPosition(z) & Node.DOCUMENT_POSITION_FOLLOWING), tabs: document.querySelectorAll('.wz-sliver-panel [data-middle-tab]').length,
    margins: !!z.querySelector('.wz-page-setup-seg [role=radio]'), headers: !!z.querySelector('[data-switch=headers]'), guide: !!document.querySelector('.wz-sliver-panel [data-style-section]') }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    const choose = async (v) => { await ev(`(() => { const s = document.querySelector('.wz-sliver-panel [data-page-type]'); if (!s) return false; const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(s, ${q(v)}); s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); await sleep(900); };
    await app.emulateDpr(1, 1366, 768);
    const open = async (theme, pageId) => {
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/${pageId}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2000);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text', 600);
      if (await ev("!document.querySelector('[data-text-fold-body=\"pagesetup\"] .wz-page-setup')?.getClientRects().length")) await click('[data-text-fold="pagesetup"]', 800);
    };
    for (const theme of [{ id: 'machina', name: 'machina' }, { id: 'plateau', name: 'arbor' }]) {
      const T = `[${theme.name}]`;
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Research'); const paper = W.wrizoCreateProject('Two Calendars'); W.wrizoSetProjectDrawer(paper.id, drawer.id);
        for (const [i, id] of ['ty-1', 'ty-2'].entries()) W.wrizoCreateJournalPage({ id, text: 'Section ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: paper.id, orderIndex: i });
        W.wrizoCreateJournalPage({ id: 'ty-loose', text: 'A loose Page\\n${WORDS}', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'loose' });
        for (const id of ['ty-1', 'ty-2', 'ty-loose']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await open(theme, 'ty-loose');
      await ev("window.__ed = document.querySelector('.forward-only-editor'); null");
      let v = await ev(READ);
      // SUCCESSOR (Dec 26, Fable l124-fable-1: a Page with no type is offered the Middle Tab too: Ink and the two built tabs). As it stood, verbatim:
      //> ok(`T1 ${T} a Page with no type reads Blank at the head of Page Settings; no Middle Tab row yet`, !!v && v.value === 'blank' && v.shown === 'Blank' && v.head && v.tabs === 0 && v.margins && !v.guide, v);
      ok(`T1 ${T} a Page with no type reads Blank at the head of Page Settings; the Middle Tab row beneath it`, !!v && v.value === 'blank' && v.shown === 'Blank' && v.head && v.tabs === 3 && v.margins && !v.guide, v);
      await choose('paper');
      v = await ev(READ); let k = await ev(KEPT);
      ok(`T2 ${T} Paper is kept on the Page; the Style Guide appears and the three rows leave Page Settings, at once`, !!v && v.value === 'paper' && v.guide && !v.margins && v.headers && k.loose === 'paper', { v, k });
      await choose('blank');
      v = await ev(READ); k = await ev(KEPT);
      ok(`T3 ${T} Blank takes the type off; the Style Guide goes and the rows come back`, !!v && v.value === 'blank' && !v.guide && v.margins && !k.has, { v, k });
      const same = await ev("window.__ed === document.querySelector('.forward-only-editor')");
      ok(`T5 ${T} her words are untouched and the editor is the same node`, same && k.words[0] === 'A loose Page\n' + WORDS, { same, words: k.words });
      await open(theme, 'ty-1');
      await choose('article');
      k = await ev(KEPT);
      await open(theme, 'ty-2');
      v = await ev(READ);
      ok(`T4 ${T} a Doc keeps the type on its record; its other Section reads it too`, k.doc === 'article' && k.onParts.every((x) => x === null) && !!v && v.value === 'article' && v.guide, { k, v });
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `TYPE-ROWS-LIVE-DEC22 VERIFY: FAIL - ${fails}/${count}` : `TYPE-ROWS-LIVE-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
