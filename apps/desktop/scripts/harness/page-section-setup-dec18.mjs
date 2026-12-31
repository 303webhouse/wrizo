// POLISH: PAGE SETUP AND SECTION SETUP, two folds on the Front menu's Text tab (Nick, Dec 18, 11:03 am; Fable's order of 12:10 pm: "go on the two folds, no new saved field"). Read in all four themes at 1366 x 768.
//   PS1  the Text tab holds the folds in this order: More, Page Setup, Section Setup, Tags; both shut until pressed; no foot icon is drawn, and the Back menu's kind menu has no Page Setup row
//   PS2  pressing Page Setup draws the zone in place and the page's rect, scroll and editor are the same node before and after (PAGE IS PRIMARY)
//   PS3  PAGE SETUP writes the key she touched to EVERY Section of her Page: Narrow on Section 2 makes all three Narrow; her words and order are untouched
//   PS4  SECTION SETUP writes only the Section she is on: Wide on Section 2 leaves 1 and 3 Narrow; the row then offers "back to the Page's" and the fold no longer says "Same as the Page"
//   PS5  one press of "back to the Page's" puts Section 2 back to Narrow and says "Same as the Page" again
//   PS6  a one-Section Page draws Page Setup and no Section Setup
//   PS7  the second fold's word is each theme's own (Section Setup; Arbor "Section setup"; Machina and Nomad "Section Setup"; Flux "Section frame")
// No new saved field: every write is one of the five keys that were already in `pageSettings`.
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/page-section-setup-dec18.mjs
// Nomad has what every look has (Fable, Dec 25, 7:19 am). The lines written for its old look stand, and are asked again only of a build that shows it (?land=0): set OLD_LOOK to true there
const OLD_LOOK = false, oldNomad = (id) => id === 'nomad' && OLD_LOOK;
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

// SUPERSEDED (POLISH, Dec 19; Nick's 8, "Section Settings", Fable's order of 12:56 pm item 3 (i): the second fold is Section Settings and the first Page Settings; Arbor and Flux keep their own nouns with the same second word). As it stood, verbatim:
// const THEMES = [
//   { id: 'plateau', name: 'arbor', attr: 'data-arbor2-room', day: 'light', word: 'Section setup' },
//   { id: 'machina', name: 'machina', attr: 'data-machina2-room', day: 'light', word: 'Section Setup' },
//   { id: 'flux', name: 'flux', attr: 'data-page', day: 'light', word: 'Section frame' },
//   { id: 'nomad', name: 'nomad', attr: 'data-nomad-room', day: 'light', word: 'Section Setup' },
// ];
const THEMES = [
  // PARKED (EXPORT, Dec 25: one set of words (Fable, Dec 25, 2:44 am and 2:51: "Flux says Page Settings and Tags"; "both capitals in Arbor and Flux")). The line as it stood, verbatim:
  // { id: 'plateau', name: 'arbor', attr: 'data-arbor2-room', day: 'light', first: 'Page settings', word: 'Section settings' },
  { id: 'plateau', name: 'arbor', attr: 'data-arbor2-room', day: 'light', first: 'Page Settings', word: 'Section Settings' },
  { id: 'machina', name: 'machina', attr: 'data-machina2-room', day: 'light', first: 'Page Settings', word: 'Section Settings' },
  // PARKED (EXPORT, Dec 25: one set of words (Fable, Dec 25, 2:44 am and 2:51: "Flux says Page Settings and Tags"; "both capitals in Arbor and Flux")). The line as it stood, verbatim:
  // { id: 'flux', name: 'flux', attr: 'data-page', day: 'light', first: 'Frame settings', word: 'Section settings' },
  { id: 'flux', name: 'flux', attr: 'data-page', day: 'light', first: 'Page Settings', word: 'Section Settings' },
  { id: 'nomad', name: 'nomad', attr: 'data-nomad-room', day: 'light', first: 'Page Settings', word: 'Section Settings' },
];
const WORDS = 'The morning light came in low across the table, and she began to write.';
const STORE = "(() => JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'))()";
// one entry's saved record, as the store holds it
const REC = (id) => `(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = ${STORE}.find((x) => x.id === ${q(id)}); return e ? { text: e.text, orderIndex: e.orderIndex, margins: e.pageSettings && e.pageSettings.margins, keys: e.pageSettings ? Object.keys(e.pageSettings).sort() : [] } : null; })()`;
const PAGE = "(() => { const p = document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); })()";
const FOLDS = "(() => [...document.querySelectorAll('.wz-sliver-panel [data-text-fold-wrap]')].map((e) => e.getAttribute('data-text-fold-wrap')))()";
const VISIBLE_ZONES = "(() => [...document.querySelectorAll('.wz-sliver-panel .wz-page-setup')].filter((e) => e.getClientRects().length).length)()";
// the Nth margins chip of a fold's zone (0 Normal, 1 Narrow, 2 Wide)
// SUCCESSOR (Dec 26, Fable l124-fable-1: a Blank Page has its Middle Tab row too, the first such row in the fold). As the two stood, verbatim:
//> const CHIP = (fold, n) => `document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg [role=radio]:nth-child(${n + 1})')`;
const CHIP = (fold, n) => `document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg:not(:has([data-middle-tab])) [role=radio]:nth-child(${n + 1})')`;
//> const CHOSEN = (fold) => `(() => { const z = document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg'); return z ? [...z.querySelectorAll('[role=radio]')].findIndex((b) => b.getAttribute('aria-checked') === 'true') : -1; })()`;
const CHOSEN = (fold) => `(() => { const z = document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-seg:not(:has([data-middle-tab]))'); return z ? [...z.querySelectorAll('[role=radio]')].findIndex((b) => b.getAttribute('aria-checked') === 'true') : -1; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: in the Text menu Page Settings, Section Settings and Saved Copies stand under Settings, shut as the menu comes; it is opened first, as she would). The old line, verbatim:
    //> const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = ${sel.startsWith('document') ? sel : `document.querySelector(${q(sel)})`}; if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    const underSettings = async () => { await ev("(() => { const b = document.querySelector('[data-text-fold=\"settings\"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return null; })()"); await new Promise((r) => setTimeout(r, 300)); };
    const click = async (sel, wait = 500) => { if (/pagesetup|sectionsetup/.test(sel)) await underSettings(); const hit = await ev(`(() => { const b = ${sel.startsWith('document') ? sel : `document.querySelector(${q(sel)})`}; if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    await app.emulateDpr(1, 1366, 768);
    // her Page: a Doc of three Sections (the first is the Page's own reading), and a loose Page of one; seeded through the seams, then the page is opened
    const up = async (theme, pageId) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; if (${q(theme.id)} !== 'nomad') W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of ['ps-1', 'ps-2', 'ps-3'].entries()) W.wrizoCreateJournalPage({ id, text: 'Section ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: i });
        W.wrizoCreateJournalPage({ id: 'ps-loose', text: 'A loose Page\\n${WORDS}', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'loose' });
        for (const id of ['ps-1', 'ps-2', 'ps-3', 'ps-loose']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`${theme.id === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme.id === 'nomad' ? '&nomad=1' : ''}#/page/${pageId}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
      await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: ${q(theme.day)} }); null` : `document.documentElement.setAttribute('data-room', ${q(theme.day)}); null`);
      await sleep(700);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
      await click('#wz-sliver-tab-text:not([aria-selected="true"])', 400);
    };

    for (const theme of THEMES) {
      const T = `[${theme.name}]`;
      await up(theme, 'ps-2');
      // PS1: the order of the folds, shut; no foot icon; the kind menu has no Page Setup row
      const folds = await ev(FOLDS);
      const shut = await ev("['pagesetup', 'sectionsetup'].map((k) => document.querySelector('[data-text-fold=\"' + k + '\"]')?.getAttribute('aria-expanded'))");
      const icon = await ev("!!document.querySelector('.wz-sliver [data-v2-setup], .wz-sliver-instruments [data-v2-setup]')");
      const at = (k) => folds.indexOf(k);
      await click('#wz-sliver-tab-parts', 500);
      const menuHad = await click('[data-doc-kind]', 500);
      const setupRow = await ev("!!document.querySelector('[data-doc-menu-item=\"setup\"]')");
      await click('[data-doc-kind]', 300); await click('#wz-sliver-tab-text', 400);
      // PARKED (EXPORT, Dec 25: the Text menu's foot is More Tools (Tags inside it), Page Settings, Section Settings (menu-review brief, piece B); Nomad keeps the old tab). As the lines stood, verbatim:
      //   ok(`PS1 ${T} the Text tab holds More, Page Setup, Section Setup, Tags in that order, both shut; no foot icon; the kind menu has no Page Setup row`,
      //     at('more') >= 0 && at('more') < at('pagesetup') && at('pagesetup') < at('sectionsetup') && at('sectionsetup') < at('tags') && shut.every((x) => x === 'false') && !icon && !setupRow, { folds, shut, icon, menuHad, setupRow });
      const tagsIn = await ev("!!document.querySelector('.wz-sliver-panel [data-text-fold-body=\"more\"] [data-text-fold=\"tags\"]')");
      const oneAfterMore = oldNomad(theme.id) ? at('sectionsetup') < at('tags') : tagsIn;
      ok(oldNomad(theme.id) ? `PS1 ${T} the Text tab holds More, Page Setup, Section Setup, Tags in that order, both shut; no foot icon; the kind menu has no Page Setup row`
        : `PS1 [successor] ${T} More Tools (Tags inside it), then Page Settings, then Section Settings, all shut; no foot icon; the kind menu has no Page Setup row`,
        at('more') >= 0 && at('more') < at('pagesetup') && at('pagesetup') < at('sectionsetup') && oneAfterMore && shut.every((x) => x === 'false') && !icon && !setupRow, { folds, shut, tagsIn, icon, menuHad, setupRow });
      // PS7: the second fold's word
      const word = await ev("(() => (document.querySelector('[data-text-fold=\"sectionsetup\"] .reorg-text-fold-word') || {}).textContent || null)()");
      // SUPERSEDED (POLISH, Dec 19): read the second fold's word only. As it stood: ok(`PS7 ${T} the second fold is called "${theme.word}"`, word === theme.word, { word });
      const firstWord = await ev("(() => (document.querySelector('[data-text-fold=\"pagesetup\"] .reorg-text-fold-word') || {}).textContent || null)()");
      ok(`PS7 ${T} the first fold is called "${theme.first}" and the second "${theme.word}"`, word === theme.word && firstWord === theme.first, { firstWord, word });

      // PS2: Page Setup opens in place; the page does not move
      const rect0 = await ev(PAGE);
      await click('[data-text-fold="pagesetup"]', 700);
      const open1 = await ev(VISIBLE_ZONES); const rect1 = await ev(PAGE);
      await click('[data-text-fold="sectionsetup"]', 700);
      const open2 = await ev(VISIBLE_ZONES); const rect2 = await ev(PAGE);
      ok(`PS2 ${T} Page Setup and Section Setup open in place; the page's rect is the same before, with one fold open and with both`, open1 === 1 && open2 === 2 && rect0 === rect1 && rect1 === rect2, { open1, open2, rect0, rect1, rect2 });

      // PS3: Narrow in the Page fold, on Section 2, reaches all three
      const before = { a: await ev(REC('ps-1')), b: await ev(REC('ps-2')), c: await ev(REC('ps-3')) };
      await click(CHIP('pagesetup', 1), 600);
      const afterPage = { a: await ev(REC('ps-1')), b: await ev(REC('ps-2')), c: await ev(REC('ps-3')) };
      const wordsKept = ['a', 'b', 'c'].every((k) => afterPage[k] && before[k] && afterPage[k].text === before[k].text && afterPage[k].orderIndex === before[k].orderIndex);
      ok(`PS3 ${T} Page Setup writes Narrow to every Section of her Page, and nothing of her words or order`, ['a', 'b', 'c'].every((k) => afterPage[k] && afterPage[k].margins === 'narrow') && wordsKept, { before, afterPage });

      // PS4: Wide in the Section fold, on Section 2, reaches only Section 2
      const sameBefore = await ev("!!document.querySelector('[data-text-fold-body=\"sectionsetup\"] [data-setup-same]')");
      const backBefore = await ev("document.querySelectorAll('[data-text-fold-body=\"sectionsetup\"] [data-setup-back]').length");
      await click(CHIP('sectionsetup', 2), 600);
      const afterSection = { a: await ev(REC('ps-1')), b: await ev(REC('ps-2')), c: await ev(REC('ps-3')) };
      const backAfter = await ev("document.querySelectorAll('[data-text-fold-body=\"sectionsetup\"] [data-setup-back]').length");
      const sameAfter = await ev("!!document.querySelector('[data-text-fold-body=\"sectionsetup\"] [data-setup-same]')");
      const pageFoldStill = await ev(CHOSEN('pagesetup')); const sectionFoldNow = await ev(CHOSEN('sectionsetup'));
      ok(`PS4 ${T} Section Setup writes Wide to Section 2 only; the row then offers "back to the Page's" and the fold stops saying "Same as the Page"`,
        afterSection.a.margins === 'narrow' && afterSection.b.margins === 'wide' && afterSection.c.margins === 'narrow' && sameBefore === true && backBefore === 0 && backAfter === 1 && sameAfter === false && pageFoldStill === 1 && sectionFoldNow === 2,
        { afterSection, sameBefore, backBefore, backAfter, sameAfter, pageFoldStill, sectionFoldNow });

      // PS5: one press of the back icon
      await click('[data-text-fold-body="sectionsetup"] [data-setup-back="margins"]', 600);
      const afterBack = { a: await ev(REC('ps-1')), b: await ev(REC('ps-2')), c: await ev(REC('ps-3')) };
      const sameAgain = await ev("!!document.querySelector('[data-text-fold-body=\"sectionsetup\"] [data-setup-same]')");
      const backGone = await ev("document.querySelectorAll('[data-text-fold-body=\"sectionsetup\"] [data-setup-back]').length");
      ok(`PS5 ${T} one press of "back to the Page's" puts Section 2 back to Narrow, and the fold says "Same as the Page" again`,
        afterBack.a.margins === 'narrow' && afterBack.b.margins === 'narrow' && afterBack.c.margins === 'narrow' && sameAgain === true && backGone === 0, { afterBack, sameAgain, backGone });

      // PS6: a one-Section Page draws Page Setup and no Section Setup
      await up(theme, 'ps-loose');
      const looseFolds = await ev(FOLDS);
      ok(`PS6 ${T} a one-Section Page draws Page Setup and no Section Setup`, looseFolds.includes('pagesetup') && !looseFolds.includes('sectionsetup'), { looseFolds });
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 28;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nPAGE-SECTION-SETUP-DEC18 VERIFY: PASS (${count} checks)` : `\nPAGE-SECTION-SETUP-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
