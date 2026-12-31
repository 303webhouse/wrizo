// POLISH: A SECTION'S OWN CHOICE (Nick's yes, Dec 19, 1:01 pm "1-3 Approved"; Fable's orders of 12:56 pm and 3:01 pm): the `own` field, and the "Apply to All Sections" box in Page Settings. Read in all four themes at 1366.
//   O1  Section Settings marks the key the Section's own: Section 2 Wide stays Wide when Page Settings changes margins (box unticked); the Sections that hold nothing of their own take the change
//   O2  the box is drawn in the Page fold of a Page with Sections, unticked when the fold opens, and not drawn on a one-Section Page
//   O3  ticked, the touched key goes to every Section and is cleared from every Section's own ("Same as the Page" again); the other keys a Section holds as own are left alone
//   O4  the box is not remembered: ticked, then the fold shut and opened again, it is unticked
//   O5  own is per key: Section 2's margins stay its own while a Page Settings line-spacing change reaches it
//   O6  "back to the Page's" clears the key from the Section's own: a later Page Settings change then reaches it
//   O7  the record: own.margins is stamped on the Section that chose it and on no other; after "back" the key stands in ownGone and no longer in own's lead
//   O8  PAGE IS PRIMARY: ticking the box and writing do not move or resize the page
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/page-setup-own-dec19.mjs
// Nomad has what every look has (Fable, Dec 25, 7:19 am). The lines written for its old look stand, and are asked again only of a build that shows it (?land=0): set OLD_LOOK to true there
const OLD_LOOK = false, oldNomad = (id) => id === 'nomad' && OLD_LOOK;
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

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
// one entry's saved record: margins, line spacing and the two own maps
const REC = (id) => `(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = ${STORE}.find((x) => x.id === ${q(id)}); const s = (e && e.pageSettings) || {}; return e ? { margins: s.margins || null, lineSpacing: s.lineSpacing == null ? null : s.lineSpacing, own: s.own || null, ownGone: s.ownGone || null } : null; })()`;
const ISOWN = (r, k) => !!(r && r.own && r.own[k] && (!r.ownGone || !r.ownGone[k] || Date.parse(r.own[k]) > Date.parse(r.ownGone[k])));
const BOX = "(() => { const b = document.querySelector('[data-text-fold-body=\"pagesetup\"] [data-setup-apply] input'); return b ? { on: b.checked, text: b.parentElement.textContent.trim() } : null; })()";
const SLIDE = (fold, v) => `(() => { const el = document.querySelector('[data-text-fold-body=${q(fold)}] .wz-page-setup-range'); if (!el) return false; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, ${q(String(v))}); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); el.dispatchEvent(new Event('blur')); return true; })()`;
const PAGE = "(() => { const p = document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); })()";
const FOLDS = "(() => [...document.querySelectorAll('.wz-sliver-panel [data-text-fold-wrap]')].map((e) => e.getAttribute('data-text-fold-wrap')))()";
const VISIBLE_ZONES = "(() => [...document.querySelectorAll('.wz-sliver-panel .wz-page-setup')].filter((e) => e.getClientRects().length).length)()";
// the Nth margins chip of a fold's zone (0 Normal, 1 Narrow, 2 Wide)
// SUCCESSOR (Dec 26, Fable 8:45: a Blank Page's Middle Tab row stands first in the fold). As the two stood, verbatim:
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

    const all3 = async () => ({ a: await ev(REC('ps-1')), b: await ev(REC('ps-2')), c: await ev(REC('ps-3')) });
    for (const theme of THEMES) {
      const T = `[${theme.name}]`;
      await up(theme, 'ps-2');
      await click('[data-text-fold="pagesetup"]', 700);
      await click('[data-text-fold="sectionsetup"]', 700);
      // O9/O10 (POLISH, Dec 19; Fable, 9:03 pm: the "?" belongs up on the fold's heading line): the note stands on the heading's own line, beside the heading and clear of its button, and the fold's body holds no note of its own
      const help = await ev(`(() => { const w = document.querySelector('[data-text-fold-wrap="pagesetup"]'); if (!w) return null; const btn = w.querySelector('[data-text-fold="pagesetup"]').getBoundingClientRect(); const n = w.querySelector('.wz-drawer-note button, .wz-drawer-note'); const body = w.querySelector('[data-text-fold-body="pagesetup"]'); const r = n && n.getBoundingClientRect(); const inBody = !!(body && body.querySelector('.wz-drawer-note')); const apply = body && body.querySelector('[data-setup-apply]'); const ar = apply && apply.getBoundingClientRect(); return { has: !!n, onLine: !!r && r.top >= btn.top - 2 && r.bottom <= btn.bottom + 2, clear: !!r && (r.right <= btn.right - 4), beside: !!r && (r.left >= btn.right - 0.5 || r.right <= btn.left + 0.5), inBody, aboveApply: !!(r && ar && r.bottom <= ar.top) }; })()`);
      // PARKED (EXPORT, Dec 25: in the Text menu Page Settings is a row at the foot that says what it holds, with no "?" (Fable, Dec 25); Nomad keeps the fold and its "?"). As the lines stood, verbatim:
      //   ok(`O9 ${T} the "?" note stands on the Page fold's heading line, inside the heading's row and not on a line of its own above "Apply to All Sections"`, !!help && help.has && help.onLine && help.aboveApply, help);
      //   ok(`O11 ${T} the "?" crosses no control: its box is wholly outside the heading button's box (beside it, on its line)`, !!help && help.has && help.onLine && help.beside, help);
      const row = await ev(`(() => { const b = document.querySelector('[data-text-fold="pagesetup"]'); if (!b) return null; const n = b.querySelector('.reorg-foot-word'), q = b.querySelector('.reorg-foot-quiet'); const rb = b.getBoundingClientRect(), rn = n && n.getBoundingClientRect(), rq = q && q.getBoundingClientRect(); return { quiet: q ? q.textContent.trim() : null, notes: document.querySelectorAll('[data-text-fold-wrap="pagesetup"] .wz-drawer-note, [data-text-fold-wrap="sectionsetup"] .wz-drawer-note').length, beside: !!(rn && rq) && rq.left >= rn.right - 0.5, sameLine: !!(rn && rq) && rq.top < rn.bottom && rq.bottom > rn.top, inside: !!rq && rq.right <= rb.right + 0.5 }; })()`);
      if (oldNomad(theme.id)) ok(`O9 ${T} the "?" note stands on the Page fold's heading line, inside the heading's row and not on a line of its own above "Apply to All Sections"`, !!help && help.has && help.onLine && help.aboveApply, help);
      else ok(`O9 [successor] ${T} the Page Settings row says what it holds, and neither fold has a "?"`, !!row && /^Letter, \d(\.\d+)?$/.test(row.quiet || '') && row.notes === 0, row);
      ok(`O10 ${T} the fold's body holds no "?" note of its own (it would stand alone on a line above the box)`, !!help && help.inBody === false, help);
      // O11 (POLISH, Dec 20; Fable's 11:46 am: arbor-129-overlaps found the "?" standing over the fold's heading button in Machina, Arbor and Flux at 1366, 1920 and 2560): no control crosses another, so the "?" stands beside the heading's button, wholly outside its box
      if (oldNomad(theme.id)) ok(`O11 ${T} the "?" crosses no control: its box is wholly outside the heading button's box (beside it, on its line)`, !!help && help.has && help.onLine && help.beside, help);
      else ok(`O11 [successor] ${T} what the row holds stands beside its name, on the same line and inside the row`, !!row && row.beside && row.sameLine && row.inside, row);
      // O2: the box
      const box0 = await ev(BOX);
      ok(`O2 ${T} the Page fold draws "Apply to All Sections", unticked when it opens`, !!box0 && box0.on === false && box0.text === 'Apply to All Sections', box0);

      // O1: Wide on Section 2 in its own fold; then Narrow in the Page fold, unticked
      await click(CHIP('sectionsetup', 2), 600);
      await click(CHIP('pagesetup', 1), 700);
      const r1 = await all3();
      ok(`O1 ${T} Section 2 keeps its own Wide while Page Settings writes Narrow to the Sections that hold nothing of their own`, r1.b.margins === 'wide' && r1.a.margins === 'narrow' && r1.c.margins === 'narrow', r1);

      // O7: the record
      ok(`O7 ${T} own.margins is stamped on Section 2 and on neither of the others`, ISOWN(r1.b, 'margins') && !ISOWN(r1.a, 'margins') && !ISOWN(r1.c, 'margins'), r1);

      // O5: line spacing is not Section 2's own, so a Page Settings change reaches it
      await ev(SLIDE('pagesetup', 1.6)); await sleep(900);
      const r5 = await all3();
      ok(`O5 ${T} own is per key: a Page Settings line-spacing change reaches Section 2 while its margins stay its own`, [r5.a, r5.b, r5.c].every((r) => r.lineSpacing === 1.6) && r5.b.margins === 'wide', r5);

      // O8 + O3: ticked, Normal reaches all three and clears Section 2's own
      const rectBefore = await ev(PAGE);
      await click('[data-text-fold-body="pagesetup"] [data-setup-apply] input', 400);
      const boxOn = await ev(BOX);
      await click(CHIP('pagesetup', 0), 700);
      const r3 = await all3();
      const rectAfter = await ev(PAGE);
      const sameNote = await ev("!!document.querySelector('[data-text-fold-body=\"sectionsetup\"] [data-setup-same]')");
      ok(`O3 ${T} ticked, Page Settings writes Normal to every Section and clears Section 2's own: it reads "Same as the Page" again`, boxOn && boxOn.on === true && [r3.a, r3.b, r3.c].every((r) => r.margins === 'normal') && !ISOWN(r3.b, 'margins') && sameNote === true, { boxOn, r3, sameNote });
      ok(`O8 ${T} ticking the box and writing do not move or resize the page (PAGE IS PRIMARY)`, rectBefore === rectAfter, { rectBefore, rectAfter });

      // O4: not remembered
      await click('[data-text-fold="pagesetup"]', 500);
      await click('[data-text-fold="pagesetup"]', 600);
      const boxShut = await ev(BOX);
      ok(`O4 ${T} the box is not remembered: shut the fold and open it, and it is unticked`, !!boxShut && boxShut.on === false, boxShut);

      // O6: Wide on Section 2 again, then "back to the Page's", then a Page change reaches it
      await click(CHIP('sectionsetup', 2), 600);
      const r6a = await ev(REC('ps-2'));
      await click('[data-text-fold-body="sectionsetup"] [data-setup-back="margins"]', 600);
      const r6b = await ev(REC('ps-2'));
      await click(CHIP('pagesetup', 2), 700);
      const r6c = await all3();
      ok(`O6 ${T} "back to the Page's" clears the key from Section 2's own: it takes the Page's value, and a later Page Settings change then reaches it`, ISOWN(r6a, 'margins') && !ISOWN(r6b, 'margins') && r6b.margins === 'normal' && [r6c.a, r6c.b, r6c.c].every((r) => r.margins === 'wide'), { r6a, r6b, r6c });

      // O2b: a one-Section Page draws no box
      await up(theme, 'ps-loose');
      await click('[data-text-fold="pagesetup"]', 700);
      const boxLoose = await ev(BOX);
      ok(`O2b ${T} a one-Section Page draws no "Apply to All Sections" box`, boxLoose === null, boxLoose);
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
// const EXPECTED = 44;   // 36 + O9 and O10 x 4 themes (parked Dec 20: O11 is added, x 4 themes)
const EXPECTED = 48;   // 36 + O9, O10 and O11 x 4 themes
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nPAGE-SETUP-OWN-DEC19 VERIFY: PASS (${count} checks)` : `\nPAGE-SETUP-OWN-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
