// STYLE ON A PAPER AND AN ARTICLE, LIVE (Fable, Dec 22; pictures 07, 08, 15; round 2 section 6). All four themes, 1366 x 768, the Front menu's Text tab.
//   S1  a Paper's Text tab leads with Style Guide (None, MLA, APA, Chicago, AP); under None the three rows are awake and there is no "Set by" line
//   S2  APA: every Section takes its Page Setup; the three rows are held (greyed, disabled), "Set by APA" with a lock and Change
//   S3  Change wakes them: no dot, no count
//   S4  Narrow: the row gets a dot and "APA Says Normal", the line reads "Set by APA, 1 Changed", with Back to APA; every Section is Narrow
//   S5  Back to APA: Normal again on every Section; the rows are held again
//   S6  Page Settings does not repeat the three rows (Headers, Footers, Apply to All and Make Default stay); Section Settings draws them with its own "Set by APA" line and Change (picture menus-2-12): held, woken by
//       its own press alone; a row changed there writes that Section alone, and Back to APA puts it right
//   S7  AP: Page Numbers stays awake; Margins and Line Spacing are held, the spacing reads 1.0
//   S8  an Article (a loose Page) has the Style Guide too; a Page with no type has none, and its Page Settings keeps all its rows
//   S9  her words are untouched and the editor is the same node before and after
//   L1  the drawn look at 2560, night and day: every word in the rows is the row's size (15, Arbor 16, Nomad 15.5); rows 36 apart (Nomad 44); no button draws an outline
//   L2  the held rows are read: at least 4.5 to 1 against the menu they stand on; "Line Spacing" and "Page Numbers" wear capitals
//   L3  one home: the Style Guide is gone from Sections' head menu on a Paper, and stays on a Page with no type
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/style-held-live-dec22.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const THEMES = [
  // `guide`: each theme's own word for the heading (Arbor and Flux say "Style guide", as the Wrizors ruled for them)
  // SUPERSEDED (POLISH, Dec 23; Fable, 12:00 am: "It is Style Guide everywhere."). As it stood, verbatim:
  // { id: 'machina', name: 'machina', guide: 'Style Guide' }, { id: 'plateau', name: 'arbor', guide: 'Style guide' }, { id: 'flux', name: 'flux', guide: 'Style guide' }, { id: 'nomad', name: 'nomad', guide: 'Style Guide' },
  { id: 'machina', name: 'machina', guide: 'Style Guide' }, { id: 'plateau', name: 'arbor', guide: 'Style Guide' }, { id: 'flux', name: 'flux', guide: 'Style Guide' }, { id: 'nomad', name: 'nomad', guide: 'Style Guide' },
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
// every word of Page Settings' rows with its size: [word, px, the Style Guide row, the "Apply to All Sections" line] (Fable, Dec 23, 12:00 am: two of them were smaller in Nomad)
const SIZES = `(() => { const b = document.querySelector('[data-text-fold-body="pagesetup"]'); if (!b) return null;
  return [...b.querySelectorAll('.wz-page-setup-label, .wz-page-setup-apply')].filter((e) => e.getClientRects().length).map((e) => [e.textContent.trim().slice(0, 22), parseFloat(getComputedStyle(e).fontSize), !!e.closest('.reorg-guide-row'), e.classList.contains('wz-page-setup-apply')]); })()`;
// one Page Settings fold's zone: which rows it draws, and which are greyed
const ZONE = (fold) => `(() => { const z = document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup'); if (!z) return null;
  const margins = z.querySelector('.wz-page-setup-seg [role=radio]'), range = z.querySelector('input[type=range]'), num = z.querySelector('[data-switch=pageNumbers]');
  return { margins: !!margins, spacing: !!range, numbers: !!num, headers: !!z.querySelector('[data-switch=headers]'), footers: !!z.querySelector('[data-switch=footers]'), apply: !!z.querySelector('[data-setup-apply]'),
    off: [!!margins && margins.disabled, !!range && range.disabled, !!num && num.disabled], def: [...z.querySelectorAll('button')].some((b) => /default/i.test(b.textContent)) }; })()`;

// the look, read off the menu: word sizes, the rows' pitch, outlines, and each held word against its own ground
const LOOK = `(() => { const body = document.querySelector('.wz-sliver-panel .wz-sliver-body'); const s = body && body.querySelector('[data-style-section]'); if (!s) return null;
  const vis = (e) => e.getClientRects().length > 0;
  const rgba = (c) => { const m = c.match(/^rgba?\\(([^)]+)\\)/) || c.match(/^color\\(srgb ([^)]+)\\)/); if (!m) return [0, 0, 0, 0]; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); const k = c.startsWith('color(') ? 255 : 1; return [p[0] * k, p[1] * k, p[2] * k, p.length > 3 ? p[3] : 1]; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
  const ground = (e) => { const stack = []; for (let x = e; x; x = x.parentElement) { const c = rgba(getComputedStyle(x).backgroundColor); if (c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } } let out = [0, 0, 0]; for (let i = stack.length - 1; i >= 0; i -= 1) out = over(stack[i], out); return out; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const ratio = (e) => { const g = ground(e); const c = rgba(getComputedStyle(e).color); const a = lum(over(c, g)), z = lum(g); return Math.round((Math.max(a, z) + .05) / (Math.min(a, z) + .05) * 10) / 10; };
  const words = [...s.querySelectorAll('.wz-page-setup-chip, .wz-page-setup-label, .wz-page-setup-value, [data-style-setby-words]')].filter(vis);
  const rows = [s.querySelector('[data-style-setby]'), ...s.querySelectorAll('[data-style-row]')].filter(Boolean).map((e) => e.getBoundingClientRect().top);
  const outlined = [...body.querySelectorAll('.mode-tbtn, .wz-page-setup-chip')].filter(vis).filter((e) => { const c = getComputedStyle(e); return parseFloat(c.borderTopWidth) > 0 && rgba(c.borderTopColor)[3] > 0; });
  return { drawn: body.hasAttribute('data-drawn'), room: ['data-room', 'data-arbor2-room', 'data-machina2-room', 'data-nomad-room'].map((a) => document.documentElement.getAttribute(a)).join('|'),
    sizes: [...new Set(words.map((e) => parseFloat(getComputedStyle(e).fontSize)))], pitch: rows.slice(1).map((t, i) => Math.round(t - rows[i])), outlined: outlined.length,
    held: [...s.querySelectorAll('[data-style-row][data-locked=true] :is(.wz-page-setup-chip, .wz-page-setup-label, .wz-page-setup-value)')].filter(vis).map((e) => [e.textContent, ratio(e)]),
    labels: [...s.querySelectorAll('.wz-page-setup-label')].map((e) => e.textContent) }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: in the Text menu Page Settings, Section Settings and Saved Copies stand under Settings, shut as the menu comes; it is opened first, as she would). The old line, verbatim:
    //> const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    const underSettings = async () => { await ev("(() => { const b = document.querySelector('[data-text-fold=\"settings\"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return null; })()"); await new Promise((r) => setTimeout(r, 300)); };
    const click = async (sel, wait = 500) => { if (/pagesetup|sectionsetup/.test(sel)) await underSettings(); const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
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
      // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): her Style Guide is one row at the menu's foot, shut until pressed). As the lines stood, verbatim:
      //   await click('#wz-sliver-tab-text', 600);
      // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
      await click('#wz-sliver-tab-text:not([aria-selected="true"])', 600);
      await click('.wz-sliver [data-text-fold="styleguide"][aria-expanded="false"]', 600);
    };

    for (const theme of THEMES) {
      const T = `[${theme.name}]`;
      await up(theme, 'st-1');
      await ev("window.__ed = document.querySelector('.forward-only-editor'); null");
      let v = await ev(READ);
      ok(`S1 ${T} a Paper's Text tab leads with the Style Guide; under None the rows are awake, no "Set by" line`, !!v && v.first && v.head === theme.guide && JSON.stringify(v.guides.map((g) => g[0])) === JSON.stringify(['None', 'MLA', 'APA', 'Chicago', 'AP'])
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
      const paperSizes = await ev(SIZES);
      const foot = await ev(`(() => { const z = document.querySelector('[data-text-fold-body="pagesetup"] .wz-page-setup'); if (!z) return null; const a = z.querySelector('[data-setup-apply]'), f = z.querySelector('[data-switch=footers]'), d = [...z.querySelectorAll('button')].find((b) => /default/i.test(b.textContent)); if (!a || !f || !d) return null;
        const r = (e) => e.getBoundingClientRect(); return { underFooters: r(a).top >= r(f).bottom - 1, overDefault: r(d).top >= r(a).bottom - 1, atRight: Math.round(r(z).right - r(d).right), own: Math.round(r(d).width) < Math.round(r(z).width * 0.8) }; })()`);
      ok(`N2 ${T} "Apply to All Sections" stands under Headers and Footers, and "Make Default" is a button of its own width at the right`, !!foot && foot.underFooters && foot.overDefault && foot.atRight <= 2 && foot.own, foot);
      // Fable, Dec 23, 8:15: a long Section name must not break "SECTION SETTINGS"; and the rule over Page Settings, the heading with its "?", stopped short of the others
      const heads = await ev(`(() => { const btn = (k) => document.querySelector('[data-text-fold="' + k + '"]'); const a = btn('pagesetup'), z = btn('sectionsetup'); if (!a || !z) return null;
        const word = z.querySelector('.reorg-text-fold-word'), name = z.querySelector('.reorg-text-fold-after'); if (!word || !name) return null;
        const kept = name.textContent; name.textContent = 'Results, and everything the harbour ledgers say about them in the winter months';
        const cut = name.scrollWidth > name.clientWidth, one = word.getClientRects().length === 1 && word.getBoundingClientRect().height < parseFloat(getComputedStyle(word).fontSize) * 2;
        name.textContent = kept;
        const ruled = (e) => { const c = getComputedStyle(e); return parseFloat(c.borderTopWidth) > 0 && !/rgba\(.*, 0\)|transparent/.test(c.borderTopColor); };
        const lineRight = (b) => { const h = b.closest('.reorg-text-fold-head'); if (h && getComputedStyle(h).boxShadow !== 'none') return Math.round(h.getBoundingClientRect().right); return ruled(b) ? Math.round(b.getBoundingClientRect().right) : null; };
        return { one, cut, height: Math.round(word.getBoundingClientRect().height), page: lineRight(a), section: lineRight(z) }; })()`);
      // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): the foot rows carry a word and a quiet note). As the lines stood, verbatim:
      //   ok(`N3 ${T} with a long Section name "Section Settings" stays on one line and the name gives way`, !!heads && heads.one && heads.cut, heads);
      const row = await ev(`(() => { const z = document.querySelector('[data-text-fold="sectionsetup"]'); if (!z) return null; const word = z.querySelector('.reorg-foot-word'), name = z.querySelector('.reorg-foot-quiet'); if (!word || !name) return null;
        const kept = name.textContent; name.textContent = 'Results, and everything the harbour ledgers say about them in the winter months';
        const cut = name.scrollWidth > name.clientWidth, one = word.getClientRects().length === 1 && word.getBoundingClientRect().height < parseFloat(getComputedStyle(word).fontSize) * 2;
        name.textContent = kept; return { one, cut, height: Math.round(word.getBoundingClientRect().height) }; })()`);
      // [EXPORT, Dec 25] Nomad keeps the old Text tab (no Text menu), so there the old line still reads it
      // PARKED, NOT DELETED (NOMAD, Dec 25: Nomad has the Text menu every look has; Fable, 12:53 pm). It stood as
      //> if (theme.name === 'nomad') ok(`N3 ${T} with a long Section name "Section Settings" stays on one line and the name gives way`, !!heads && heads.one && heads.cut, heads);
      ok(`N3 ${T} [successor] with a long Section name the row "Section Settings" stays on one line and the name gives way`, !!row && row.one && row.cut, row);
      // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): no rule stands over either row; the one line above the foot does). As the lines stood, verbatim:
      //   ok(`N4 ${T} the rule over Page Settings runs as far as the rule over Section Settings`, !!heads && heads.page === heads.section, heads);
      const rules = await ev(`(() => { const clear = (c) => /rgba\(.*, 0\)|transparent/.test(c); const ruled = (e) => { const c = getComputedStyle(e); return (parseFloat(c.borderTopWidth) > 0 && !clear(c.borderTopColor)) || c.boxShadow !== 'none'; };
        const foot = document.querySelector('[data-text-foot]'); const rows = ['pagesetup', 'sectionsetup'].map((k) => document.querySelector('[data-text-fold="' + k + '"]'));
        if (!foot || rows.some((r) => !r)) return null; return { rows: rows.map((b) => ruled(b) || ruled(b.parentElement)), foot: ruled(foot) }; })()`);
      // PARKED, NOT DELETED (NOMAD, Dec 25: Nomad has the Text menu every look has; Fable, 12:53 pm). It stood as
      //> if (theme.name === 'nomad') ok(`N4 ${T} the rule over Page Settings runs as far as the rule over Section Settings`, !!heads && heads.page === heads.section, heads);
      ok(`N4 ${T} [successor] neither Page Settings' row nor Section Settings' draws a rule of its own; the one line stands above the foot`, !!rules && rules.foot && rules.rows.every((r) => !r), rules);
      ok(`S6 ${T} Page Settings does not repeat the three rows; the rest stay`, !!page && !page.margins && !page.spacing && !page.numbers && page.headers && page.footers && page.apply && page.def, page);
      // SUPERSEDED (Fable, Dec 22, 8:58 pm; picture menus-2-12: Section Settings has its own "Set by APA" line and Change). As it stood:
      // await click('[data-text-fold="sectionsetup"]', 800);
      // const held = await ev(ZONE('sectionsetup'));
      // await click('[data-style-change]', 800);
      // const woke = await ev(ZONE('sectionsetup'));
      // ok(`S6 ${T} Section Settings' three are greyed while held and wake with Change`, !!held && held.margins && held.spacing && held.numbers && held.off.every(Boolean) && !!woke && woke.off.every((o) => !o), { held, woke });
      await click('[data-text-fold="sectionsetup"]', 800);
      const SEC = `(() => { const s = document.querySelector('[data-text-fold-body="sectionsetup"] [data-held="section"]'); if (!s) return null; return { line: s.querySelector('[data-style-setby-words]')?.textContent || null, change: !!s.querySelector('[data-style-change]'), back: s.querySelector('[data-style-back]')?.textContent || null,
        rows: [...s.querySelectorAll('[data-style-row]')].map((r) => [r.getAttribute('data-style-row'), r.getAttribute('data-locked') === 'true']) }; })()`;
      const sheld = await ev(SEC);
      await click('[data-text-fold-body="sectionsetup"] [data-style-change]', 800);
      const swoke = await ev(SEC); const above = await ev(READ);
      ok(`S6 ${T} Section Settings has its own "Set by APA" and Change: three rows held, woken by its own press alone`, !!sheld && sheld.line === 'Set by APA' && sheld.change && sheld.rows.length === 3 && sheld.rows.every(([, l]) => l)
        && !!swoke && swoke.rows.every(([, l]) => !l) && !!above && Object.values(above.rows).every((r) => r.locked), { sheld, swoke, above: above && above.rows });
      await ev(`[...document.querySelectorAll('[data-text-fold-body="sectionsetup"] [data-style-row=margins] [role=radio]')].find((b) => b.textContent === 'Wide')?.click(); null`); await sleep(900);
      const sch = await ev(SEC); const own = await ev(SETUPS(['st-1', 'st-2']));
      await click('[data-text-fold-body="sectionsetup"] [data-style-back]', 900);
      const restored = await ev(SETUPS(['st-1', 'st-2']));
      ok(`S6 ${T} a row changed in Section Settings writes that Section alone; Back to APA puts it right`, !!sch && sch.line === 'Set by APA, 1 Changed' && sch.back === 'Back to APA' && own[0].margins === 'wide' && own[1].margins === 'normal' && restored.every((s) => s.margins === 'normal'), { sch, own: own.map((s) => s.margins), restored: restored.map((s) => s.margins) });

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
      const blankSizes = await ev(SIZES);
      ok(`N1 ${T} Page Settings' words are one size: the Style Guide row and "Apply to All Sections" as the rows round them`, !!paperSizes && !!blankSizes && blankSizes.some((r) => r[2]) && paperSizes.some((r) => r[3]) && new Set([...paperSizes, ...blankSizes].map((r) => r[1])).size === 1, { paperSizes, blankSizes });
      ok(`S8 ${T} an Article has the Style Guide; a Page with no type has none, and keeps all its Page Settings rows`, !!art && art.head === theme.guide && none === null && !!bz && bz.margins && bz.spacing && bz.numbers && bz.headers, { art: art && art.head, none, bz });

      const size = { machina: 15, arbor: 16, flux: 15, nomad: 15.5 }[theme.name], pitch = theme.name === 'nomad' ? 44 : 36;
      for (const room of theme.id === 'flux' ? ['dark'] : ['dark', 'light']) {
        await app.emulateDpr(1, 2560, 1250);
        await up(theme, 'st-1');
        if (theme.id !== 'flux') { await ev(`document.documentElement.setAttribute('data-room', ${q(room)}); null`); await sleep(1200); }
        await click('[data-style-guide="apa"]', 1200);
        const look = await ev(LOOK);
        ok(`L1 [${theme.name} ${room}] 2560: every word in the rows is ${size}, rows ${pitch} apart, no button outlined`, !!look && look.drawn && look.sizes.length === 1 && Math.abs(look.sizes[0] - size) <= 0.5 && look.pitch.length === 3 && look.pitch.every((p) => Math.abs(p - pitch) <= 1) && look.outlined === 0, look);
        ok(`L2 [${theme.name} ${room}] the held rows are read (4.5 to 1), and the two names wear capitals`, !!look && look.held.length >= 8 && look.held.every(([, r]) => r >= 4.5) && look.labels.includes('Line Spacing') && look.labels.includes('Page Numbers'), look && { low: look.held.filter(([, r]) => r < 4.5), labels: look.labels, room: look.room });
      }
      await app.emulateDpr(1, 1366, 768);
      const menuItems = async (pageId) => { await up(theme, pageId); await click('#wz-sliver-tab-parts', 900); await click('[data-doc-kind]', 700); return ev("[...document.querySelectorAll('[data-doc-menu-item]')].map((b) => b.getAttribute('data-doc-menu-item'))"); };
      const onPaper = await menuItems('st-1'), onBlank = await menuItems('st-blank');
      // SUPERSEDED (Fable, Dec 22: the box at Sections' head is gone; a Page with no Style tab chooses its guide in Page Settings). As it stood: ok(`L3 ${T} the Style Guide is gone from Sections' head menu on a Paper, and stays on a Page with no type`, onPaper.length > 0 && !onPaper.includes('style') && onBlank.includes('style'), { onPaper, onBlank });
      await up(theme, 'st-blank'); await click('[data-text-fold="pagesetup"]', 800);
      const rowOnBlank = await ev("(() => { const s = document.querySelector('[data-text-fold-body=pagesetup] [data-style-guide-row]'); return s ? [...s.options].map((o) => o.textContent) : null; })()");
      ok(`L3 ${T} one home: no Style Guide at Sections' head on a Paper or a Page with no type; the latter chooses it in Page Settings`, !onPaper.includes('style') && !onBlank.includes('style') && JSON.stringify(rowOnBlank) === JSON.stringify(['None', 'MLA', 'APA', 'Chicago', 'AP']), { onPaper, onBlank, rowOnBlank });
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `STYLE-HELD-LIVE-DEC22 VERIFY: FAIL - ${fails}/${count}` : `STYLE-HELD-LIVE-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
