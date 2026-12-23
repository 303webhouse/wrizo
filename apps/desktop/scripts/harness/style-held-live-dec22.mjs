// STYLE ON A PAPER AND AN ARTICLE, LIVE (Fable, Dec 22; pictures 07, 08, 15; round 2 section 6). All four themes, 1366 x 768, the Front menu's Text tab.
//   S1  a Paper's Text tab leads with Style Guide (None, MLA, APA, Chicago, AP); under None the three rows are awake and there is no "Set by" line
//   S2  APA: every Section takes its Page Setup; the three rows are held (greyed, disabled), "Set by APA" with a lock and Change
//   S3  Change wakes them: no dot, no count
//   S4  Narrow: the row gets a dot and "APA Says Normal", the line reads "Set by APA, 1 Changed", with Back to APA; every Section is Narrow
//   S5  Back to APA: Normal again on every Section; the rows are held again
//   S6  Page Settings does not repeat the three rows (Headers, Footers, Apply to All and Make Default stay); Section Settings' three are greyed while held and wake with Change
//   S7  AP: Page Numbers stays awake; Margins and Line Spacing are held, the spacing reads 1.0
//   S8  an Article (a loose Page) has the Style Guide too; a Page with no type has none, and its Page Settings keeps all its rows
//   S9  her words are untouched and the editor is the same node before and after
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/style-held-live-dec22.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const THEMES = [
  { id: 'machina', name: 'machina' }, { id: 'plateau', name: 'arbor' }, { id: 'flux', name: 'flux' }, { id: 'nomad', name: 'nomad' },
];
const WORDS = 'The harbour keeps two calendars. The official one runs from January.';
const STORE = "(() => JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'))()";
const SETUPS = (ids) => `(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const all = ${STORE}; return ${q(ids)}.map((id) => { const e = all.find((x) => x.id === id) || {}; const s = e.pageSettings || {}; return { margins: s.margins, sp: s.lineSpacing, num: s.pageNumbers && [s.pageNumbers.on, s.pageNumbers.placement], size: s.size, text: e.text }; }); })()`;
const READ = `(() => { const s = document.querySelector('.wz-sliver-panel [data-style-section]'); if (!s) return null; const vis = (e) => !!e && e.getClientRects().length > 0;
  const type = document.querySelector('.wz-sliver-panel .wz-sliver-type');
  const rows = Object.fromEntries([...s.querySelectorAll('[data-style-row]')].map((r) => [r.getAttribute('data-style-row'), { locked: r.getAttribute('data-locked') === 'true', changed: r.getAttribute('data-changed') === 'true',
    off: [...r.querySelectorAll('button, input')].every((b) => b.disabled), says: r.querySelector('[data-style-says]')?.textContent || null, dot: vis(r.querySelector('.reorg-style-dot')),
    chosen: r.querySelector('[role=radio][aria-checked=true]')?.textContent || null, value: r.querySelector('.wz-page-setup-value')?.textContent || null }]));
  return { first: !type || !!(s.compareDocumentPosition(type) & Node.DOCUMENT_POSITION_FOLLOWING), head: s.querySelector('.wz-sliver-h')?.textContent,
    guides: [...s.querySelectorAll('[data-style-guide]')].map((b) => [b.textContent, b.getAttribute('aria-checked') === 'true']),
    line: s.querySelector('[data-style-setby-words]')?.textContent || null, lock: vis(s.querySelector('[data-style-setby] svg')), change: vis(s.querySelector('[data-style-change]')), back: s.querySelector('[data-style-back]')?.textContent || null, rows }; })()`;
// one Page Settings fold's zone: which rows it draws, and which are greyed
const ZONE = (fold) => `(() => { const z = document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup'); if (!z) return null;
  const margins = z.querySelector('.wz-page-setup-seg [role=radio]'), range = z.querySelector('input[type=range]'), num = z.querySelector('[data-switch=pageNumbers]');
  return { margins: !!margins, spacing: !!range, numbers: !!num, headers: !!z.querySelector('[data-switch=headers]'), footers: !!z.querySelector('[data-switch=footers]'), apply: !!z.querySelector('[data-setup-apply]'),
    off: [!!margins && margins.disabled, !!range && range.disabled, !!num && num.disabled], def: [...z.querySelectorAll('button')].some((b) => /default/i.test(b.textContent)) }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    await app.emulateDpr(1, 1366, 768);
    const up = async (theme, pageId) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; if (${q(theme.id)} !== 'nomad') W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Research'); const paper = W.wrizoCreateProject('Two Calendars'); W.wrizoSetProjectDrawer(paper.id, drawer.id); W.wrizoPatchProject(paper.id, { docSettings: { menuType: 'paper' } });
        for (const [i, id] of ['st-1', 'st-2'].entries()) W.wrizoCreateJournalPage({ id, text: 'Section ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: paper.id, orderIndex: i });
        W.wrizoCreateJournalPage({ id: 'st-article', text: 'An article\\n${WORDS}', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'loose' });
        W.wrizoPatchEntry('st-article', { pageSettings: { menuType: 'article' } });
        W.wrizoCreateJournalPage({ id: 'st-blank', text: 'A blank Page\\n${WORDS}', createdAt: '2026-04-06T00:00:00.000Z', source: 'page', origin: 'loose' });
        for (const id of ['st-1', 'st-2', 'st-article', 'st-blank']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`${theme.id === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme.id === 'nomad' ? '&nomad=1' : ''}#/page/${pageId}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text', 600);
    };

    for (const theme of THEMES) {
      const T = `[${theme.name}]`;
      await up(theme, 'st-1');
      await ev("window.__ed = document.querySelector('.forward-only-editor'); null");
      let v = await ev(READ);
      ok(`S1 ${T} a Paper's Text tab leads with the Style Guide; under None the rows are awake, no "Set by" line`, !!v && v.first && v.head === 'Style Guide' && JSON.stringify(v.guides.map((g) => g[0])) === JSON.stringify(['None', 'MLA', 'APA', 'Chicago', 'AP'])
        && v.guides[0][1] && v.line === null && Object.values(v.rows).length === 3 && Object.values(v.rows).every((r) => !r.locked && !r.changed && !r.off), v);
      await click('[data-style-guide="apa"]', 900);
      v = await ev(READ); let st = await ev(SETUPS(['st-1', 'st-2']));
      ok(`S2 ${T} APA sets every Section and holds the rows: "Set by APA", a lock, Change`, st.every((s) => s.margins === 'normal' && s.sp === 2 && s.num && s.num[0] === true && s.num[1] === 'top-right' && s.size === 12)
        && !!v && v.line === 'Set by APA' && v.lock && v.change && !v.back && Object.values(v.rows).every((r) => r.locked && r.off), { st, v });
      await click('[data-style-change]', 600);
      v = await ev(READ);
      ok(`S3 ${T} Change wakes the rows: no dot, no count`, !!v && v.line === 'Set by APA' && !v.change && !v.lock && Object.values(v.rows).every((r) => !r.locked && !r.off && !r.changed), v);
      await ev("[...document.querySelectorAll('[data-style-row=margins] [role=radio]')].find((b) => b.textContent === 'Narrow')?.click(); null"); await sleep(900);
      v = await ev(READ); st = await ev(SETUPS(['st-1', 'st-2']));
      ok(`S4 ${T} Narrow: a dot and "APA Says Normal", "Set by APA, 1 Changed", Back to APA; every Section Narrow`, !!v && v.rows.margins.dot && v.rows.margins.changed && v.rows.margins.says === 'APA Says Normal' && v.line === 'Set by APA, 1 Changed' && v.back === 'Back to APA'
        && st.every((s) => s.margins === 'narrow'), { st, v });
      await click('[data-style-back]', 900);
      v = await ev(READ); st = await ev(SETUPS(['st-1', 'st-2']));
      ok(`S5 ${T} Back to APA: Normal again on every Section, the rows held again`, st.every((s) => s.margins === 'normal') && !!v && v.line === 'Set by APA' && v.change && Object.values(v.rows).every((r) => r.locked && !r.changed), { st, v });

      await click('[data-text-fold="pagesetup"]', 800);
      const page = await ev(ZONE('pagesetup'));
      ok(`S6 ${T} Page Settings does not repeat the three rows; the rest stay`, !!page && !page.margins && !page.spacing && !page.numbers && page.headers && page.footers && page.apply && page.def, page);
      await click('[data-text-fold="sectionsetup"]', 800);
      const held = await ev(ZONE('sectionsetup'));
      await click('[data-style-change]', 800);
      const woke = await ev(ZONE('sectionsetup'));
      ok(`S6 ${T} Section Settings' three are greyed while held and wake with Change`, !!held && held.margins && held.spacing && held.numbers && held.off.every(Boolean) && !!woke && woke.off.every((o) => !o), { held, woke });

      await click('[data-style-guide="ap"]', 900);
      v = await ev(READ);
      ok(`S7 ${T} AP: Page Numbers stays awake; the others are held, the spacing reads 1.0`, !!v && v.line === 'Set by AP' && !v.rows.pageNumbers.locked && !v.rows.pageNumbers.off && v.rows.margins.locked && v.rows.lineSpacing.locked && v.rows.lineSpacing.value === '1.0' && v.rows.pageNumbers.chosen === 'Off', v);

      const words = await ev(SETUPS(['st-1', 'st-2']));
      const same = await ev("window.__ed === document.querySelector('.forward-only-editor')");
      ok(`S9 ${T} her words are untouched and the editor is the same node`, same && words[0].text === 'Section 1\n' + WORDS && words[1].text === 'Section 2\n' + WORDS, { same, words: words.map((w) => w.text) });

      await up(theme, 'st-article');
      const art = await ev(READ);
      await up(theme, 'st-blank');
      const none = await ev(READ);
      await click('[data-text-fold="pagesetup"]', 800);
      const bz = await ev(ZONE('pagesetup'));
      ok(`S8 ${T} an Article has the Style Guide; a Page with no type has none, and keeps all its Page Settings rows`, !!art && art.head === 'Style Guide' && none === null && !!bz && bz.margins && bz.spacing && bz.numbers && bz.headers, { art: art && art.head, none, bz });
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `STYLE-HELD-LIVE-DEC22 VERIFY: FAIL - ${fails}/${count}` : `STYLE-HELD-LIVE-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
